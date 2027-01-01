# Spec Delta

## ADDED Requirements

### Requirement: Normalisation des temperatures avant regulation

Avant le calcul de regulation, l'integration SHALL exprimer en Celsius la consigne et la temperature courante fournies dans l'unite de temperature systeme de Home Assistant. Les seuils absolus et d'hysteresis SHALL ainsi conserver le meme sens en Celsius et en Fahrenheit.

#### Scenario: Decisions equivalentes sous Celsius et Fahrenheit

- **GIVEN** deux mesures et consignes equivalentes, l'une exprimee en Celsius et l'autre en Fahrenheit
- **WHEN** la regulation evalue les seuils d'allumage et d'extinction
- **THEN** les deux calculs produisent le meme etat de chauffe et la meme raison de decision

#### Scenario: Seuil de securite equivalent sous Fahrenheit

- **GIVEN** une limite de securite stockee a 26 °C et Home Assistant utilise Fahrenheit
- **WHEN** la temperature courante atteint 78.8 °F, y compris sans consigne disponible
- **THEN** la limite de securite est atteinte et la decision logicielle demande l'arret
