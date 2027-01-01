# Spec Delta

## ADDED Requirements

### Requirement: Equivalence Celsius et Fahrenheit du pilotage de puissance

Le calcul de puissance SHALL utiliser des ecarts en °C et une pente stabilisee en °C/h. Des mesures et historiques equivalents exprimes en Celsius ou en Fahrenheit SHALL produire le meme index de niveau et la meme priorite, y compris aux limites des seuils.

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
