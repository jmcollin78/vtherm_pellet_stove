# power-control

## Purpose

Decrire le choix et la transmission optionnelle d'un niveau de puissance en
1.0.1. Le niveau choisi n'est pas une mesure de puissance reellement consommee.
Le choix ON/OFF appartient a la regulation, pas a la table de niveaux.

## Mapping

`delta_t = consigne - temperature`, pente en degres par heure, indices a partir
de zero et `n` nombre de niveaux, ordonnes du plus faible au plus fort.

| Intervalle de delta_t   | Pente      | Index calcule                                       | Exemple avec 5 niveaux |
| ----------------------- | ---------- | --------------------------------------------------- | ---------------------- |
| `delta_t >= 2.0`        | quelconque | `n - 1`                                             | 4                      |
| `1.0 <= delta_t < 2.0`  | `< 0.3`    | `max(0, n - 2)`                                     | 3                      |
| `1.0 <= delta_t < 2.0`  | `>= 0.3`   | `min(n - 1, n // 2 + 1)` si `n > 2`, sinon `n // 2` | 3                      |
| `0.3 <= delta_t < 1.0`  | `< 0.2`    | `n // 2`                                            | 2                      |
| `0.3 <= delta_t < 1.0`  | `>= 0.2`   | `max(0, n // 2 - 1)` si `n > 2`, sinon `n // 2`     | 1                      |
| `-0.3 <= delta_t < 0.3` | quelconque | 0                                                   | 0                      |
| `delta_t < -0.3`        | quelconque | 0                                                   | 0                      |

## Requirements

### Requirement: Pilotage optionnel pendant la chauffe

Pour un sous-jacent `climate`, le controleur SHALL calculer un niveau uniquement si le pilotage est active et une liste non vide existe ; le handler SHALL l'envoyer uniquement en chauffe et avec pilotage actif. Pour un sous-jacent binaire `switch` ou `input_boolean`, le pilotage SHALL rester effectivement desactive, quels que soient les reglages enregistres. La desactivation SHALL ne pas desactiver l'hysteresis ni les temporisations.

#### Scenario: Pilotage desactive

- **GIVEN** `power_control_enabled = false`
- **WHEN** la regulation decide ON
- **THEN** aucun niveau n'est calcule ni envoye et la decision ON reste valide

#### Scenario: Sous-jacent binaire avec valeurs globales activees

- **GIVEN** un sous-jacent `switch` ou `input_boolean` et `power_control_enabled = true` dans les reglages effectifs enregistres
- **WHEN** la regulation decide ON
- **THEN** aucun niveau de puissance n'est calcule ni envoye
- **AND** la decision ON, l'hysteresis et les temporisations restent operationnelles

### Requirement: Validation de la liste du mapper

`PowerMapper` SHALL lever `ValueError` pour une liste vide, a sa construction
ou lors du remplacement de `power_levels`. Le controleur SHALL ne pas creer
de mapper si le pilotage est desactive ou si aucun niveau n'est fourni.
Le rejet du composant seul ne signifie donc pas que le controleur rejette
une configuration sans niveaux.

#### Scenario: Mapper sans niveau

- **WHEN** `PowerMapper` est construit avec `power_levels = []`
- **THEN** il leve `ValueError`

### Requirement: Selection par ecart et pente

Hors boost, avec une temperature disponible, le mapper SHALL suivre la table
Mapping, sauf que `delta_t < -0.3 °C` SHALL designer le minimum. Il SHALL
utiliser la pente stabilisee, ou zero si elle est absente. Les seuils
SHALL representer des ecarts en °C et des pentes en °C/h. La valeur demandee
SHALL etre celle de la liste configuree a l'index choisi, borne entre zero et
le dernier index lors de sa conversion en valeur.

#### Scenario: Ecart important et pente faible

- **GIVEN** les niveaux `['1', '2', '3', '4', '5']`
- **WHEN** `delta_t = 1.5 °C` et la pente vaut 0.1 °C/h
- **THEN** l'index vaut 3 et la valeur correspondante est `'4'`

#### Scenario: Pente absente

- **GIVEN** les cinq niveaux integres et `delta_t = 1.5 °C`
- **WHEN** la pente est absente et aucun boost n'est actif
- **THEN** le mapper choisit l'index 3, pas l'index configure par defaut 2

#### Scenario: Limite a 0.3

- **GIVEN** les cinq niveaux integres et une pente de 0.1 °C/h
- **WHEN** `delta_t = 0.3 °C`
- **THEN** le mapper choisit l'index 2 et non l'index minimum

### Requirement: Niveau de repli sans changement de la decision ON

Si le controleur a decide ON et que la temperature est absente, il SHALL
utiliser `power_default_level_index`, sauf boost actif. Si la temperature
depasse la consigne de plus de 0.3 °C, il SHALL demander le niveau minimal,
meme pendant un boost. Cette demande SHALL ne pas modifier la decision ON et
reste soumise au delai entre changements de niveau.

#### Scenario: Marche minimale encore obligatoire

- **GIVEN** un controleur maintenu ON par la duree minimale de marche et aucun boost
- **WHEN** `delta_t < -0.3 °C`
- **THEN** il reste ON et demande le niveau minimal

#### Scenario: Temperature absente

- **GIVEN** un controleur maintenu ON et aucun boost
- **WHEN** la temperature est absente
- **THEN** il utilise l'index de repli configure et conserve la decision ON

#### Scenario: Boost et temperature au-dessus de la consigne

- **GIVEN** une chauffe ON avec boost actif et une consigne de 20 °C
- **WHEN** la temperature est de 20.4 °C
- **THEN** le niveau demande est le niveau minimal, sans annuler la decision ON

### Requirement: Declenchement et expiration du boost

Avec le boost active, une hausse de consigne d'au moins 0.5 degre entre deux
calculs SHALL fixer `boost_until` a maintenant plus `power_boost_duration_min`.
Le premier calcul sans consigne precedente SHALL ne pas declencher de boost.
Le boost SHALL etre actif strictement avant cette echeance et demander le
dernier niveau si ON et le pilotage sont actifs, sauf si le minimum est
prioritaire. Sa transmission SHALL respecter le delai et sa remise a zero
sur changement de consigne.

#### Scenario: Hausse suffisante

- **GIVEN** une consigne precedente de 20 °C et une duree de boost de 15 minutes
- **WHEN** la consigne passe a 21 °C a T et la chauffe est autorisee
- **THEN** le niveau maximal est demande jusqu'a T plus 15 minutes, echeance exclue, sauf depassement prioritaire

#### Scenario: Petite hausse

- **WHEN** la consigne passe de 20 a 20.3 °C
- **THEN** aucun nouveau boost n'est declenche

#### Scenario: Premier calcul

- **GIVEN** aucune consigne precedente
- **WHEN** le premier calcul demande la chauffe
- **THEN** aucun boost n'est declenche, quel que soit l'ecart a la temperature mesuree

#### Scenario: Echeance exacte

- **GIVEN** un boost se terminant a T et les cinq niveaux integres
- **WHEN** le calcul s'execute a T avec ON, `delta_t = 0.5 °C` et une pente nulle, sans nouvelle hausse de consigne
- **THEN** le boost est inactif et le mapper demande l'index 2

### Requirement: Detection du boost avant les decisions d'arret

Avec le boost active, le controleur SHALL comparer les consignes avant les
priorites HVAC OFF, securite, observation physique et temporisations.
Une hausse suffisante SHALL donc pouvoir fixer une echeance meme si le
calcul reste OFF. Une chauffe autorisee avant cette echeance SHALL demander
le boost sauf si le niveau minimal est prioritaire ; un arret ne constitue
pas a lui seul une annulation de l'echeance.

#### Scenario: Hausse pendant le mode OFF

- **GIVEN** un controleur arrete, une consigne precedente de 20 °C et un boost de 15 minutes
- **WHEN** un calcul recoit une consigne de 21 °C en mode `off` a T
- **THEN** il reste arrete avec `hvac_off` et memorise une fin de boost a T plus 15 minutes
- **WHEN** un calcul en mode `heat` autorise ON a T plus 5 minutes sans nouvelle hausse et sans depassement prioritaire
- **THEN** il demande le niveau maximal pour le temps de boost restant

### Requirement: Boost desactive

Avec `power_boost_enabled = false`, le controleur SHALL ne pas declencher de
nouveau boost ni utiliser une echeance memorisee pour forcer le niveau maximal.
Le choix de puissance SHALL alors suivre le mapping ou le repli, si le
pilotage est actif et la decision ON.

#### Scenario: Hausse sans boost

- **GIVEN** le boost desactive, les cinq niveaux integres et une consigne precedente de 20
- **WHEN** la consigne passe a 21 avec une mesure de 19.5 et une pente nulle, et ON est autorise
- **THEN** l'index choisi vaut 3 selon le mapping, sans nouveau boost

### Requirement: Boost subordonne a la regulation

Un boost actif SHALL ne pas forcer une transition ON interdite par le mode
HVAC, la securite haute, l'observation physique ou la temporisation d'arret.

#### Scenario: Boost pendant le refroidissement logiciel

- **GIVEN** un boost actif, un delai minimal d'arret non ecoule et une observation physique explicitement non chauffante
- **WHEN** la temperature demande la chauffe
- **THEN** le controleur reste OFF avec `locked_off`, sans commande de puissance

#### Scenario: Boost avec observation physique bloquante

- **GIVEN** un boost actif, un controleur arrete et `allow_turn_on = false`
- **WHEN** la temperature demande la chauffe
- **THEN** il reste OFF avec `physical_state_not_confirmed_off`, sans commande de puissance

### Requirement: Transmission du niveau aux sous-jacents climate

Le handler SHALL traduire la valeur choisie en appel `climate.set_fan_mode`
ou `climate.set_preset_mode` selon `power_control_attribute`, avec l'identifiant
de chaque sous-jacent `climate` et la valeur correspondante. Il SHALL ne pas
repeter un index deja memorise comme commande tant que la configuration
effective du pilotage ne l'invalide pas. La transmission SHALL respecter le
delai de stabilisation. Une commande ne prouve pas l'application materielle.

#### Scenario: Nouveau niveau fan_mode

- **GIVEN** une chauffe active, `power_control_attribute = 'fan_mode'`, un nouvel index de valeur `'3'` et le delai ecoule
- **WHEN** le handler applique la puissance
- **THEN** il demande `climate.set_fan_mode` avec `fan_mode = '3'` sur chaque sous-jacent climate
- **AND** un second controle au meme index ne repete pas cet appel

#### Scenario: Valeur changee au meme index

- **GIVEN** l'index 2 deja commande avec la valeur `'3'`
- **WHEN** une mise a jour remplace la valeur a cet index par `'high'`
- **THEN** la memorisation est invalidee et le nouveau niveau peut etre envoye

#### Scenario: Nouveau niveau preset_mode

- **GIVEN** une chauffe active, `power_control_attribute = 'preset_mode'`, un nouvel index de valeur `'high'` et le delai ecoule
- **WHEN** le handler applique la puissance
- **THEN** il demande `climate.set_preset_mode` avec `preset_mode = 'high'` sur chaque sous-jacent climate

### Requirement: Absence de boost de puissance sur contact sec

Pour un sous-jacent binaire `switch` ou `input_boolean`, l'integration SHALL ne pas activer de boost de puissance ni exposer un niveau courant applicable, meme si le boost est configure ou restaure. Elle SHALL ne pas envoyer de commande `climate.set_fan_mode` ou `climate.set_preset_mode` pour ce parcours. L'inhibition SHALL rester effective apres une mise a jour des options sans modifier les durees ni les dates de transition.

#### Scenario: input_boolean avec boost configure

- **GIVEN** un sous-jacent `input_boolean` et `power_boost_enabled = true`
- **WHEN** la consigne augmente suffisamment pour declencher un boost sur un climate
- **THEN** aucun boost de puissance n'est actif pour le switch et aucun niveau n'est expose comme applicable
- **AND** une hausse de consigne ne contourne pas les garde-fous ON/OFF

#### Scenario: Reprise avec ancien niveau et ancien boost

- **GIVEN** un sous-jacent `switch` ou `input_boolean` et un Store contenant un niveau et une echeance de boost
- **WHEN** le runtime est restaure
- **THEN** le diagnostic ne presente ni niveau applicable ni boost actif
- **AND** les dates ON/OFF exploitables restent disponibles pour la reprise des temporisations

#### Scenario: Options reactivees pendant la chauffe

- **GIVEN** une chauffe commandee par un sous-jacent `switch` ou `input_boolean`
- **WHEN** une mise a jour des options active la puissance et le boost
- **THEN** ces fonctions restent inhibees pour le switch sans modification de l'echeance ON/OFF

### Requirement: Conservation du pilotage de puissance climate

L'ajout des sous-jacents binaires `switch` et `input_boolean` SHALL conserver pour les sous-jacents `climate` le choix optionnel du niveau, le boost, la transmission `fan_mode` ou `preset_mode` et la non-repetition d'un niveau inchange. Leur inhibition SHALL ne pas modifier les reglages enregistres ni le comportement des thermostats climate.

#### Scenario: Deux thermostats partageant les reglages globaux

- **GIVEN** un thermostat avec un sous-jacent `switch` ou `input_boolean` et un thermostat avec climate utilisant des reglages globaux de puissance actives
- **WHEN** chacun demande la chauffe
- **THEN** le sous-jacent binaire reste sans pilotage de niveau et le climate conserve son pilotage configure
- **AND** les reglages globaux enregistres restent inchanges

### Requirement: Delai entre changements de puissance

Le pilotage SHALL respecter le delai configure entre deux commandes de niveaux
differents, en hausse comme en baisse. Il SHALL conserver seulement la demande
la plus recente et la reevaluer a l'echeance, meme sans nouvelle mesure.
Le niveau demande SHALL ne pas etre presente comme deja commande pendant ce
delai.

#### Scenario: Oscillation pendant le delai

- **GIVEN** le niveau 3 commande a T et un delai de 10 minutes
- **WHEN** les niveaux demandes alternent entre 2 et 4 avant T plus 10 minutes
- **THEN** aucune commande de niveau different n'est envoyee avant l'echeance

#### Scenario: Derniere demande a l'echeance sans nouvelle mesure

- **GIVEN** le niveau 3 commande a T et le niveau 2 demande a T plus 1 minute
- **WHEN** l'echeance de 10 minutes est atteinte sans nouvelle mesure et que la chauffe reste autorisee
- **THEN** le niveau est recalcule et la demande toujours valide est transmise

#### Scenario: Retour au niveau deja commande

- **GIVEN** le niveau 3 commande et une demande differee de niveau 2
- **WHEN** la demande redevient 3 avant l'echeance
- **THEN** aucune commande de niveau 2 n'est envoyee a l'echeance

#### Scenario: Desactivation du delai

- **GIVEN** le delai configure a 0 minute
- **WHEN** un niveau different est demande pendant la chauffe
- **THEN** le delai ne differe pas la commande

### Requirement: Remise a zero sur changement de consigne

Une modification effective de consigne SHALL effacer le delai de puissance
pour ce thermostat et provoquer un nouveau calcul. Le premier calcul sans
consigne precedente SHALL ne pas compter comme modification. Apres une nouvelle
commande de niveau, le delai SHALL repartir de cette commande.

#### Scenario: Nouvelle consigne pendant le delai

- **GIVEN** le niveau 3 commande depuis 2 minutes et un delai de 10 minutes
- **WHEN** la consigne change et que le nouveau niveau demande est 4
- **THEN** le niveau 4 est commande sans attendre les 8 minutes restantes
- **AND** le delai repart de cette nouvelle commande

#### Scenario: Consigne modifiee sans changement de niveau

- **GIVEN** le niveau 3 commande depuis 2 minutes et une demande identique apres modification de consigne
- **WHEN** une nouvelle mesure demande ensuite le niveau 2 sans autre commande entre-temps
- **THEN** le niveau 2 est eligible sans attendre l'ancienne echeance

#### Scenario: Meme valeur de consigne

- **GIVEN** un delai en cours
- **WHEN** un controle est declenche sans modification effective de la valeur de consigne
- **THEN** le delai reste inchange

### Requirement: Pente de temperature stabilisee

Le pilotage SHALL echantillonner la temperature valide a chaque controle,
meme differe et sans nouvelle mesure. Sa pente SHALL utiliser l'ecart des
temperatures divise par le temps en heures, entre deux echantillons espaces
d'au moins 10 minutes dans une fenetre de 15 minutes. Il SHALL ne pas utiliser
la pente instantanee VTherm. Une lecture ne prouve pas une nouvelle mesure.

#### Scenario: Historique suffisant

- **GIVEN** une temperature de 20 °C il y a 12 minutes et de 20.1 °C maintenant
- **WHEN** ces echantillons sont retenus dans la fenetre
- **THEN** la pente est de 0.5 °C/h

#### Scenario: Historique insuffisant ou expire

- **WHEN** aucune paire d'echantillons valides de la fenetre n'est espacee d'au moins 10 minutes
- **THEN** la pente est indisponible et le mapping utilise une pente nulle

#### Scenario: Controle sans nouvelle mesure

- **GIVEN** une temperature courante de 20 °C echantillonnee a T
- **WHEN** un controle differe lit toujours 20 °C a T plus 10 minutes sans nouvelle mesure du capteur
- **THEN** cette lecture constitue un nouvel echantillon et la pente calculee vaut 0 °C/h
- **AND** le pilotage ne considere pas cette lecture comme la preuve d'une nouvelle mesure

### Requirement: Priorite des arrets et cycle de vie du delai

Le delai de puissance SHALL ne jamais retarder une decision ou commande OFF.
Une demande differee SHALL etre annulee a l'arret, a la desactivation du
pilotage ou au retrait du handler. Une reprise ON SHALL recalculer la demande
avec l'etat courant, sans reutiliser une ancienne demande differee.

#### Scenario: Arret pendant le delai

- **GIVEN** une chauffe ON avec une demande de puissance differee
- **WHEN** HVAC passe OFF ou le seuil de securite est atteint
- **THEN** l'arret logiciel est traite immediatement et la demande differee est annulee

#### Scenario: Ancienne demande apres retrait

- **GIVEN** une demande de puissance differee
- **WHEN** le handler est retire avant l'echeance
- **THEN** aucune commande differee n'est envoyee par cet ancien handler

### Requirement: Equivalence Celsius et Fahrenheit du pilotage de puissance

Le calcul de puissance SHALL utiliser des ecarts en °C et une pente stabilisee
en °C/h. Des mesures et historiques equivalents exprimes en Celsius ou en
Fahrenheit SHALL produire le meme index de niveau et la meme priorite, y
compris aux limites des seuils.

#### Scenario: Limites des seuils d'ecart equivalentes

- **GIVEN** cinq niveaux et des mesures equivalentes donnant des ecarts de 0.3 °C, 1 °C et 2 °C en Celsius ou en Fahrenheit
- **WHEN** le mapper choisit un niveau pour chaque ecart avec une pente inferieure a ses seuils
- **THEN** chaque paire Celsius/Fahrenheit produit le meme index, y compris a l'egalite des seuils

#### Scenario: Limite de pente equivalente

- **GIVEN** cinq niveaux, un ecart de 0.6 °C ou 1.08 °F, et des historiques equivalents dont la pente vaut 0.2 °C/h ou 0.36 °F/h
- **WHEN** le mapper choisit un niveau
- **THEN** chaque representation atteint le seuil de pente et produit le meme index

#### Scenario: Niveau minimal prioritaire au boost

- **GIVEN** une chauffe maintenue ON, un boost actif, et une temperature superieure a la consigne de 0.4 °C ou 0.72 °F
- **WHEN** le controleur choisit le niveau de puissance a partir de mesures equivalentes Celsius ou Fahrenheit
- **THEN** les deux calculs conservent la decision ON et demandent le niveau minimal au lieu du niveau de boost

#### Scenario: Pente stabilisee equivalente au seuil

- **GIVEN** des historiques equivalents de 20 °C a 20.04 °C et de 68 °F a 68.072 °F sur 12 minutes, avec une consigne de 20.64 °C ou 69.152 °F donnant un ecart final de 0.6 °C ou 1.08 °F
- **WHEN** le handler echantillonne les historiques avant le choix de puissance
- **THEN** les deux pentes atteignent 0.2 °C/h et les deux calculs demandent le meme index

#### Scenario: Pente juste sous le seuil haut

- **GIVEN** quatre niveaux, un ecart de 1.5 °C ou 2.7 °F, et des historiques equivalents dont la pente vaut 0.299 °C/h ou 0.5382 °F/h
- **WHEN** le mapper choisit un niveau
- **THEN** les deux representations choisissent l'index 2, la branche sous le seuil de 0.3 °C/h

#### Scenario: Seuil haut de pente equivalent

- **GIVEN** quatre niveaux, un ecart de 1.5 °C ou 2.7 °F, et des historiques equivalents dont la pente vaut 0.3 °C/h ou 0.54 °F/h
- **WHEN** le mapper choisit un niveau
- **THEN** les deux representations atteignent le seuil inclusif et choisissent l'index 3

## Observations

La desactivation du boost ne supprime pas en elle-meme l'ancienne date
`boost_until` de l'etat persiste ; le diagnostic la masque tant que le boost
n'est pas actif. `BoostManager.cancel` efface cette date, mais cette methode
n'est pas appelee dans le chemin de regulation actuel. Elle n'introduit pas
une commande utilisateur d'annulation du boost.

L'acceptation d'une commande de puissance ne garantit pas son application
reelle. L'ancienne limite de l'anti-spam est decrite pour la reference 1.0.1
dans [l'observation O-04](../../observations.md).

## Traceability

- [Table et conversion des niveaux](../../../custom_components/vtherm_pellet_stove/pellet/power_mapper.py) : constructeur, setter `power_levels`, `choose_level_index`, `level_value`.
- [Boost](../../../custom_components/vtherm_pellet_stove/pellet/boost.py) : `maybe_trigger`, `is_boosting`.
- [Integration au controleur](../../../custom_components/vtherm_pellet_stove/pellet/controller.py) : `_compute_level_index` et ordre des priorites de `_compute`.
- [Transmission et invalidation](../../../custom_components/vtherm_pellet_stove/handler.py) : `_apply_power_level`, `async_update_options`.
- [Tests de mapping](../../../tests/test_power_mapper.py) : table, pente absente, bornage de valeur, deux niveaux, `test_empty_power_levels_raises`.
- [Tests du controleur](../../../tests/test_controller.py) : scenarios 8 et 9 ; l'expiration exactement a l'echeance est etablie par lecture de `is_boosting`.
- [Tests du handler](../../../tests/test_handler.py) : application de puissance, non-repetition, `test_duration_only_options_update_does_not_reapply_power_level`, `test_changed_effective_power_value_is_reapplied`.
- [Tests d'equivalence Fahrenheit](../../../tests/test_handler.py) : `test_power_mapping_thresholds_are_equivalent_in_celsius_and_fahrenheit`, `test_power_mapping_uses_equivalent_stabilized_slope_at_threshold`, `test_minimum_level_is_prioritized_over_boost_in_both_units` ; [tests de pente](../../../tests/test_temperature_history.py) : historique stabilise.
- Le boost desactive, le declenchement pendant OFF, le premier calcul sans boost, la validation du setter de niveaux et l'envoi `preset_mode` sont etablis par lecture du code ; aucun test automatise distinct n'est revendique pour ces cas.