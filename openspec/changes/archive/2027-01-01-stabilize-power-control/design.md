# Design

## Context

Voir [la proposition](proposal.md). Le handler lit actuellement la temperature,
la consigne et `last_temperature_slope` de VTherm, puis le controleur choisit un
index a chaque calcul. Le handler memorise ensuite un index comme applique,
meme si un appel a echoue ou si aucune cible n'existe (observation O-04).
Le calcul et les appels sont serialises par le verrou du handler ; le Store
conserve deja l'etat logiciel par thermostat.

## Goals / Non-Goals

**Goals:**

- Separer la demande courante du controleur de la derniere commande emise et
  eviter qu'un diagnostic de niveau courant presente une demande differee
  comme deja commandee.
- Rendre l'echeance independante de la frequence de publication du capteur et
  reprendre le delai apres un redemarrage lorsque son repere est disponible.
- Calculer les ecarts et la pente du pilotage en °C et °C/h.

**Non-Goals:**

- Prouver l'etat physique, modifier les regles ON/OFF ou piloter des contacts
  binaires en puissance.
- Filtrer la mesure d'entree de VTherm, changer sa pente de fenetre, introduire
  un nouveau service ou refondre tous les calculs de temperature du plugin.
- Garantir un nombre de changements horaire dans tous les cas : les changements
  de consigne peuvent volontairement remettre le delai a zero.
- Implementer la normalisation Fahrenheit, traitee separement par la PR #20.

## Decisions

### Stabilisation des commandes

Le calcul produit un niveau demande. Un composant de stabilisation par handler
compare cette demande a la derniere valeur commandee pour chaque cible et
attribut. L'echeance est calculee depuis la derniere commande de niveau.
Elle est inclusive. Tant que l'echeance n'est pas atteinte, une seule action
differee est planifiee ; son callback repasse sous le verrou et recalcule la
regulation depuis les valeurs courantes au lieu de rejouer une valeur perimee.
Un changement de consigne numerique effectivement observe libere le delai ;
il ne cree pas de boost si le seuil de boost existant n'est pas atteint.
La premiere lecture n'est pas un changement.

Le retour au niveau deja commande annule l'action inutile. La modification
du delai recalcule son echeance a partir du repere conserve. OFF reste
immediat, annule l'action differee et ne remet pas artificiellement a zero le
repere : une reprise ON reste soumise au temps restant. Le retrait, la
desactivation et le changement de cible annulent les callbacks obsoletes.
Les modifications de liste ou d'attribut invalident la correspondance de
valeur sans supprimer le repere temporel ; la nouvelle valeur reste soumise
au delai.

Alternative ecartee : attendre la prochaine mesure, qui peut ne jamais arriver,
ou prevoir une exception pour une forte variation de temperature, contraire au
delai explicitement demande. Aucune hysteresis supplementaire sur les seuils
de puissance n'est imposee : le delai couvre la limitation de frequence et
evite un nouveau reglage supplementaire.

### Priorites et erreurs

La selection applique dans cet ordre : pilotage disponible, depassement strict
de 0,3 °C donnant le minimum, boost actif, temperature manquante donnant le
repli, puis mapping normal. Le delai porte sur les commandes de puissance, pas
sur les decisions ON/OFF. Le minimum au-dessus de la consigne est donc demande
immediatement, mais sa transmission peut attendre l'echeance.

La date est celle d'une tentative de commande effectivement lancee, et non
celle d'une simple demande. Une exception ou une absence de cible est signalee ;
elle ne doit pas faire croire qu'un niveau est confirme. En cas d'echec,
l'eventuelle nouvelle tentative respecte le meme delai, sans boucle serree.
Une acceptation de service non bloquante n'est pas une confirmation du poele.
Le traitement des cibles multiples conserve les resultats distincts afin de
ne pas masquer un echec partiel.

Alternative ecartee : appliquer le niveau au minimum en ignorant la temporisation.
Cela contredirait la signification du delai ; les veritables priorites d'arret
restent, elles, independantes du pilotage de puissance.

### Historique et pente

Une fenetre locale bornee de 15 minutes conserve les lectures de temperature
valides echantillonnees et horodatees a chaque controle, y compris les valeurs
identiques a des instants distincts et les controles differes sans nouvelle
mesure. La pente est calculee entre les echantillons le plus ancien et le plus
recent de la fenetre, si au moins 10 minutes les separent. Un echantillon ancien
est retire ; sans paire eligible, la pente est absente et le mapping utilise zero.
Les horodatages egaux ou retrogrades et les valeurs non finies ne doivent pas
produire de division invalide ou de pente inventee.

Un echantillon est une lecture de la valeur courante, pas la preuve d'une
nouvelle mesure du capteur. Des controles sans mise a jour peuvent prolonger
une valeur identique dans l'historique et influencer la pente.

Le calcul de puissance utilise des temperatures en Celsius, des ecarts en °C
et une pente en °C/h. La normalisation des entrees releve de la PR #20 et
n'est pas implementee dans ce change. L'historique est vide au demarrage et
n'est pas persiste. Les seuils de regulation ON/OFF hors pilotage de puissance
ne sont pas modifies.

Alternative ecartee : la pente VTherm point par point est trop sensible a la
quantification. Une moyenne externe du capteur influerait aussi sur la decision
ON/OFF, au-dela du perimetre.

### Reprise et configuration

Le Store etend l'etat par des reperes facultatifs de commande et la consigne
associee ; les anciens enregistrements restent valides. Une consigne differente
observee au redemarrage libere le delai. La persistance des reperes doit
respecter la serialisation et la protection contre un ancien handler deja
remplace. Une premiere installation ou un historique inexploitable n'invente
pas de commande passee et n'applique donc pas de delai retrospectif.

La cle `power_min_level_interval_min` est definie une fois dans les champs
partages. Les formulaires HA et l'API WebSocket reutilisent ces bornes ; les
cartes du dashboard, traductions et guides FR/EN suivent le meme contrat.
Valeur par defaut : 10 minutes, de 0 a 120, pas de 1. La portee et les
notifications de reglages conservent leurs regles existantes.

## Risks / Trade-offs

- [Retard de changement de puissance] → Documenter le delai et son exception
  sur modification de consigne ; le changement OFF n'est jamais differe.
- [Historique insuffisant ou capteur fige] → Pente nulle sans paire exploitable ;
  les lectures repetees peuvent masquer l'absence de nouvelles mesures et
  aucune garantie de qualite de la mesure n'est fournie. L'historique est borne
  en temps.
- [Absence de confirmation ou erreur partielle] → Distinguer demande, tentative
  et resultat de service, journaliser les echecs et ne pas promettre l'etat
  materiel ; les tentatives sont espacees.
- [Convergence avec la PR #20] → Preserver son traitement des unites et
  verifier les nouveaux calculs de puissance en °C et °F apres sa fusion ;
  avant celle-ci, la compatibilite Fahrenheit n'est pas garantie par ce change.
- [Donnees originales du ticket indisponibles] → Tester des traces synthetiques
  deterministes ; ne revendiquer le resultat du rejeu reel qu'apres obtention
  des mesures. Une trace synthetique sans changement de consigne et avec
  delai de 10 minutes ne doit pas depasser six changements par heure.

## Migration Plan

Les anciennes entrees recoivent le nouveau defaut par resolution, sans ecrire
directement dans `.storage`. Les anciens etats sans repere restent lisibles.
La desactivation explicite du delai a 0 minute facilite un retour au rythme
anterieur, sans retablir l'ancienne pente ni le repli moyen. Un retour a une
version anterieure ignore les nouveaux champs ; aucune garantie de conservation
du repere par cette ancienne version n'est supposee.
