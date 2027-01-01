# Spec Delta

## ADDED Requirements

### Requirement: Reglage du delai de puissance dans le dashboard

Les cartes globale et locale SHALL afficher et enregistrer le delai de
changement de puissance avec les bornes et la portee de la configuration
effective. Le champ SHALL etre desactive lorsque le pilotage de puissance
est desactive, sans perdre sa valeur. Son libelle et son aide SHALL exister
en francais et en anglais.

#### Scenario: Modification du delai

- **GIVEN** la carte d'une entree modifiable avec pilotage de puissance actif
- **WHEN** l'utilisateur choisit 15 minutes et enregistre
- **THEN** la valeur 15 est transmise dans la portee de cette carte et relue

#### Scenario: Pilotage inactif

- **GIVEN** un delai de 10 minutes
- **WHEN** le pilotage de puissance est desactive dans la carte
- **THEN** le champ du delai est desactive et conserve sa valeur 10

#### Scenario: Valeur refusee

- **WHEN** une valeur du delai hors de ses bornes est enregistree
- **THEN** la carte affiche l'erreur sur le champ et ne sauvegarde aucune valeur du lot
