# Spec Delta

## MODIFIED Requirements

### Requirement: Identite de l'appareil de diagnostic

Le capteur SHALL utiliser la cle de traduction `pellet_debug`, le nommage
d'entite HA et un `unique_id` de la forme
`vtherm_pellet_stove_<unique_id VTherm>_debug`. Son appareil de rattachement
SHALL etre l'appareil du thermostat Versatile Thermostat, afin que les entites de
l'entree du thermostat le contiennent. Si cet appareil ne peut pas etre resolu,
le capteur SHALL se rattacher a l'appareil propre
`vtherm_pellet_stove_<unique_id VTherm>` du domaine `vtherm_pellet_stove`, de
fabricant `VTherm Pellet Stove` et de modele `Pellet Regulation`.

La migration SHALL conserver l'`entity_id` et l'`unique_id` existants. Elle SHALL
NOT promettre la conservation du nom affiche, qui derive de l'appareil.

#### Scenario: Creation du diagnostic

- **WHEN** le capteur d'un thermostat d'identifiant unique U est cree et que
  l'appareil de ce thermostat est connu du registre
- **THEN** le capteur est rattache a l'appareil du thermostat
- **AND** sa cle de traduction vaut `pellet_debug`
- **AND** son `unique_id` vaut `vtherm_pellet_stove_U_debug`

#### Scenario: Repli sur un appareil propre

- **WHEN** l'appareil du thermostat n'est pas encore present dans le registre au
  moment de la creation du capteur
- **THEN** le capteur est rattache a l'appareil
  `vtherm_pellet_stove_U` du domaine du plugin au lieu d'etre omis

#### Scenario: Migration d'une installation existante

- **WHEN** une installation dont le capteur etait rattache a l'appareil propre du
  plugin passe a cette version
- **THEN** l'`entity_id` et l'`unique_id` du capteur sont inchanges
- **AND** l'appareil de rattachement devient celui du thermostat

#### Scenario: Nom affiche apres migration

- **WHEN** l'appareil de rattachement change
- **THEN** le nom affiche du capteur derive desormais du nom du thermostat, sans
  que l'integration ne garantisse la conservation de l'ancien libelle
