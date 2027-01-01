# Spec Delta

## ADDED Requirements

### Requirement: Unites des reglages de temperature

Les formulaires et l'API du dashboard SHALL afficher et accepter les seuils de temperature dans l'unite Home Assistant selectionnee. L'integration SHALL stocker les temperatures absolues et les intervalles en Celsius, en appliquant leur conversion respective.

#### Scenario: Affichage des valeurs stockees en Celsius sous Fahrenheit

- **GIVEN** Home Assistant utilise Fahrenheit et les valeurs stockees sont 26 °C, 0.5 °C et 0.3 °C
- **WHEN** le formulaire ou l'API du dashboard lit ces reglages
- **THEN** les valeurs affichees sont respectivement 78.8 °F, 0.9 °F et 0.54 °F, avec l'unite °F

#### Scenario: Enregistrement des valeurs saisies en Fahrenheit

- **GIVEN** Home Assistant utilise Fahrenheit
- **WHEN** l'utilisateur enregistre un seuil absolu de 80.6 °F et des hysteresis de 1.8 °F et 3.6 °F
- **THEN** l'integration stocke respectivement 27 °C, 1 °C et 2 °C

#### Scenario: Lecture de l'API dans l'unite systeme

- **GIVEN** Home Assistant utilise Fahrenheit et la configuration enregistree contient un seuil absolu de 40 °C
- **WHEN** le dashboard lit la configuration avec l'unite `system`
- **THEN** la reponse indique °F et renvoie le seuil sous la forme 104 °F
