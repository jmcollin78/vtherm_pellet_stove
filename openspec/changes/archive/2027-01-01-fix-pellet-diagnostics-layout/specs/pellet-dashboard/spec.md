# Spec Delta

## ADDED Requirements

### Requirement: Thermostat diagnosis fits the available width

Le widget de diagnostic SHALL conserver lisibles ses libelles et ses valeurs
dans la largeur de la carte, sans les tronquer ni les faire deborder.

#### Scenario: Carte etroite en francais

- **WHEN** la carte est etroite et contient des libelles ou valeurs longs
- **THEN** les textes reviennent a la ligne si necessaire et restent visibles
  dans la carte, y compris les motifs et les valeurs des garde-fous

#### Scenario: Diagnostic en anglais

- **WHEN** le diagnostic est affiche en anglais sur une carte etroite
- **THEN** ses libelles et valeurs restent visibles sans debordement horizontal
