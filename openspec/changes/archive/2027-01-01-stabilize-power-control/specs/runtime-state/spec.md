# Spec Delta

## ADDED Requirements

### Requirement: Reprise du delai de commande de puissance

L'integration SHALL conserver par thermostat la date, la valeur et la cible
de la derniere commande de puissance ainsi que la consigne utilisee. Apres
redemarrage, elle SHALL reprendre le delai restant lorsque ces donnees sont
exploitables. La reprise SHALL ne pas assimiler la commande a une confirmation
physique. Sans historique exploitable, aucune date de commande SHALL etre inventee.

#### Scenario: Redemarrage pendant le delai

- **GIVEN** une commande de niveau 3 a T, une consigne de 20 °C et un delai de 10 minutes
- **WHEN** Home Assistant redemarre a T plus 2 minutes avec la meme consigne et une demande de niveau 2
- **THEN** la demande attend au moins T plus 10 minutes avant sa transmission

#### Scenario: Consigne modifiee pendant l'arret

- **GIVEN** une commande sauvegardee avec une consigne de 20 °C et un delai non ecoule
- **WHEN** Home Assistant redemarre avec une consigne de 21 °C
- **THEN** le delai de puissance est remis a zero et le niveau est recalcule

#### Scenario: Ancien stockage sans repere de puissance

- **GIVEN** un stockage cree avant ce changement sans date de commande de puissance
- **WHEN** le thermostat est restaure
- **THEN** aucune date n'est inventee et la premiere commande reste eligible
- **AND** les dates ON/OFF existantes restent disponibles
