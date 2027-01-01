# Spec Delta

## ADDED Requirements

### Requirement: Delai de changement de puissance configurable

L'integration SHALL proposer `power_min_level_interval_min` comme entier de 0
a 120 minutes, par pas de 1, avec 10 minutes par defaut. La valeur 0 SHALL
desactiver le delai, sans desactiver le pilotage, le boost ou la regulation
ON/OFF. Les formulaires SHALL utiliser les memes bornes que l'API.

#### Scenario: Installation existante sans le nouveau champ

- **GIVEN** une entree globale ou locale creee avant l'ajout du parametre
- **WHEN** les reglages effectifs sont resolus sans ce champ
- **THEN** le delai effectif est de 10 minutes sans migration destructive

#### Scenario: Desactivation volontaire du delai

- **WHEN** l'utilisateur enregistre 0 minute pour le delai
- **THEN** cette valeur est acceptee et les autres reglages sont conserves

#### Scenario: Valeur hors limites

- **WHEN** une valeur inferieure a 0 ou superieure a 120 minutes est soumise
- **THEN** elle est refusee sans enregistrer la modification

### Requirement: Mise a jour du delai en cours de fonctionnement

Une modification du delai SHALL s'appliquer a chaud aux thermostats de la
portee concernee. Elle SHALL recalculer l'echeance depuis la derniere commande
de niveau et SHALL ne pas effacer l'historique ON/OFF.

#### Scenario: Diminution du delai

- **GIVEN** une commande de niveau date de 6 minutes et le delai vaut 10 minutes
- **WHEN** le delai devient 5 minutes
- **THEN** une demande differente toujours valide devient eligible immediatement
- **AND** les dates ON/OFF sont conservees
