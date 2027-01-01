# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Ecart equivalent en Fahrenheit

- **GIVEN** une consigne de 68 °F, une temperature de 67.46 °F et une pente de 0 °F/h
- **WHEN** le pilotage calcule l'ecart
- **THEN** il applique la meme tranche que pour 20 °C et 19.7 °C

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

#### Scenario: Seuil equivalent en Fahrenheit

- **GIVEN** une chauffe ON avec boost actif et une consigne de 68 °F
- **WHEN** la temperature est de 68.72 °F
- **THEN** le niveau demande est le niveau minimal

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

## ADDED Requirements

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

Le pilotage SHALL calculer sa pente depuis ses temperatures recentes dans une
fenetre de 15 minutes, avec au moins 10 minutes entre les deux mesures retenues.
Il SHALL utiliser la difference des temperatures divisee par le temps ecoule
en heures et ne SHALL pas utiliser la pente instantanee VTherm.

#### Scenario: Historique suffisant

- **GIVEN** une temperature de 20 °C il y a 12 minutes et de 20.1 °C maintenant
- **WHEN** ces mesures sont retenues dans la fenetre
- **THEN** la pente est de 0.5 °C/h

#### Scenario: Historique insuffisant ou expire

- **WHEN** aucune paire de mesures valides de la fenetre n'est espacee d'au moins 10 minutes
- **THEN** la pente est indisponible et le mapping utilise une pente nulle

#### Scenario: Mesures Fahrenheit equivalentes

- **GIVEN** une temperature de 68 °F il y a 12 minutes et de 68.18 °F maintenant
- **WHEN** ces mesures sont retenues dans la fenetre
- **THEN** la pente utilisee pour le mapping est de 0.5 °C/h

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
