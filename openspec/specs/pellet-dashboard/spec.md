# pellet-dashboard Specification

## Purpose

Definir la presence de `vtherm_pellet_stove` dans le dashboard Versatile
Thermostat : declaration conditionnelle, contributions visibles, lecture et
ecriture des reglages par une API dediee a l'integration, portee globale ou
dediee, action de reinitialisation, et textes des cartes.

## Requirements

### Requirement: Plugin works without VTherm Dashboard

L'integration SHALL rester pleinement fonctionnelle lorsque le dashboard n'est
pas installe. Le dashboard SHALL etre declare comme dependance d'ordre de
demarrage facultative, jamais comme dependance obligatoire, et son absence SHALL
NOT lever d'erreur, SHALL NOT journaliser d'avertissement et SHALL NOT empecher
la creation d'une entite.

#### Scenario: Dashboard absent au demarrage

- **WHEN** l'integration demarre alors que le dashboard n'est pas installe
- **THEN** l'integration se charge normalement et publie son capteur de
  diagnostic comme d'habitude

#### Scenario: Aucun echec visible du dashboard manquant

- **WHEN** le dashboard est absent et que l'utilisateur consulte le journal de
  l'integration
- **THEN** aucun erreur ni avertissement concernant le dashboard absent n'est
  enregistre

#### Scenario: Dashboard installe apres l'integration

- **WHEN** le dashboard est installe alors que l'integration est deja chargee
- **THEN** l'integration ne contribue aucune carte jusqu'a son rechargement, et
  ses entites continuent de fonctionner

### Requirement: UI plugin registration is conditional

L'integration SHALL declarer son module JavaScript aupres de l'API du dashboard
uniquement lorsque le dashboard est present dans l'instance Home Assistant en
cours. La declaration SHALL porter une plage de versions de dashboard supportees
et le module SHALL etre servi depuis un chemin statique local appartenant a
l'integration. La declaration SHALL etre retiree au dechargement de
l'integration.

#### Scenario: Enregistrement quand le dashboard est present

- **WHEN** l'integration demarre et que le dashboard est charge
- **THEN** l'integration declare son module avec une contrainte de version et
  l'expose sur un chemin statique local

#### Scenario: Enregistrement ignore sans dashboard

- **WHEN** l'integration demarre et que le dashboard n'est pas charge
- **THEN** aucune declaration n'est faite et aucun chemin statique n'est requis

#### Scenario: Retrait au dechargement

- **WHEN** l'integration est dechargee
- **THEN** la declaration du module est retiree du registre du dashboard

### Requirement: Sensor is discoverable on the thermostat device

Le capteur de diagnostic SHALL etre rattache a l'appareil du thermostat
Versatile Thermostat, afin que le SDK du dashboard le trouve a partir de
l'identifiant de l'entree du thermostat. Le rattachement SHALL conserver la cle
de traduction, l'`unique_id` et, autant que Home Assistant le permette,
l'`entity_id` existant. Lorsque l'appareil du thermostat ne peut pas etre
resolu, l'integration SHALL retomber sur un appareil propre afin qu'aucun
capteur ne disparaisse.

#### Scenario: Capteur trouve par le chemin standard du SDK

- **WHEN** un thermostat en regulation pellet possede un capteur de diagnostic
- **THEN** la recherche des entites de l'entree du thermostat par le SDK retourne
  ce capteur par sa cle de traduction `pellet_debug`

#### Scenario: Identite conservee apres le changement d'appareil

- **WHEN** une installation existante passe a cette version
- **THEN** l'`entity_id` et l'`unique_id` du capteur restent inchanges, seul son
  appareil de rattachement et son nom affiche changent

#### Scenario: Repli quand l'appareil du thermostat est introuvable

- **WHEN** le thermostat cible n'a pas encore d'appareil dans le registre
- **THEN** le capteur est cree sur un appareil propre a l'integration au lieu
  d'etre omis

### Requirement: Overview card lists every pellet thermostat

L'integration SHALL fournir un widget de l'onglet Tableau de bord qui liste tous
les thermostats en regulation pellet. Chaque ligne SHALL afficher le nom
convivial du thermostat, sa phase, son dernier motif publie et sa prochaine
echeance autorisee. Le widget SHALL lire uniquement les etats et attributs
publies et SHALL NOT appeler de service. Le widget SHALL occuper deux colonnes de
la grille, et non la largeur entiere.

#### Scenario: Plusieurs poeles en regulation pellet

- **WHEN** plusieurs thermostats en regulation pellet existent et que le
  dashboard affiche le widget
- **THEN** une ligne est affichee pour chacun, avec son nom, sa phase, son
  dernier motif et son echeance

#### Scenario: Largeur du widget

- **WHEN** le dashboard place le widget de synthese
- **THEN** il occupe deux colonnes de la grille, ou la totalite de la ligne sur
  un dashboard qui n'en compte que deux : un tableau de quatre colonnes se lit
  mieux sur une demi-largeur qu'etire sur toute la page

#### Scenario: Marge interieure du widget de synthese

- **WHEN** le dashboard affiche le widget de synthese
- **THEN** son titre est a la meme distance du bord de la carte que celui d'un
  widget natif, la carte etant dessinee par le dashboard et non par le widget

#### Scenario: Aucun poele en regulation pellet

- **WHEN** aucun thermostat n'utilise la regulation pellet
- **THEN** le widget n'est pas affiche

#### Scenario: Valeur absente

- **WHEN** un poele ne publie pas d'echeance exploitable
- **THEN** la colonne affiche l'absence de valeur au lieu d'une valeur inventee
  ou de zero

### Requirement: Thermostat card shows the pellet diagnosis

L'integration SHALL fournir un widget de la vue d'ensemble d'un thermostat qui
presente les etats de diagnostic de la regulation pellet. Le widget SHALL
s'afficher exactement pour les thermostats en regulation pellet et SHALL NOT
inventer de valeur lorsqu'une donnee manque.

#### Scenario: Thermostat en regulation pellet

- **WHEN** le thermostat affiche utilise la regulation pellet
- **THEN** le widget presente la phase, l'etat de chauffe, la part de marche, le
  niveau courant, la duree ecoulee, l'etat du boost et les garde-fous publies

#### Scenario: Thermostat sans regulation pellet

- **WHEN** le thermostat affiche n'utilise pas la regulation pellet
- **THEN** le widget n'est pas affiche

#### Scenario: Marge interieure du widget de diagnostic

- **WHEN** le dashboard affiche le widget de diagnostic
- **THEN** son titre est a la meme distance du bord de la carte que celui d'un
  widget natif, la carte etant dessinee par le dashboard et non par le widget

### Requirement: Configuration card edits the effective settings

L'integration SHALL fournir une carte de configuration dans le menu d'un
thermostat en regulation pellet et une carte equivalente pour l'entree globale
dans le menu general. Chaque carte SHALL afficher les valeurs effectivement
utilisees, les rendre modifiables et les enregistrer, et SHALL dessiner sa propre
barre d'actions avec une action d'enregistrement et une action d'annulation.
L'ecriture SHALL etre differee jusqu'a l'action d'enregistrement.

#### Scenario: Modification puis enregistrement

- **WHEN** l'utilisateur modifie plusieurs valeurs puis active l'enregistrement
- **THEN** toutes les valeurs modifiees sont ecrites en une seule operation et la
  carte affiche les valeurs enregistrees

#### Scenario: Annulation d'une modification

- **WHEN** l'utilisateur annule apres avoir modifie des valeurs sans enregistrer
- **THEN** les valeurs affichees reviennent a celles qui sont effectivement
  utilisees et aucune ecriture n'est faite

#### Scenario: Refus de validation

- **WHEN** une valeur sort de la plage autorisee est enregistree
- **THEN** l'erreur est affichee au voisinage du champ concerne et aucune valeur
  n'est ecrite

#### Scenario: Barre d'actions propre a la carte

- **WHEN** le dashboard affiche la carte
- **THEN** aucune barre d'actions propre au dashboard n'est ajoutee sous la
  carte, la carte gerant elle-meme ses ecritures

#### Scenario: Cadre de la carte

- **WHEN** la carte de configuration est affichee
- **THEN** elle dessine son propre cadre, avec le meme contenu et la meme zone
  d'actions que les sections de configuration natives du dashboard

#### Scenario: Largeur de la carte de configuration

- **WHEN** la carte de configuration est affichee sur une page large
- **THEN** elle prend la largeur de la page jusqu'a une largeur qui reste
  lisible, comme la carte d'une section de configuration native, et elle est
  entouree de la meme marge

#### Scenario: Ordre des actions

- **WHEN** la carte d'un thermostat dessine ses actions
- **THEN** l'action de reinitialisation est a gauche, puis l'annulation, puis
  l'enregistrement a l'extreme droite, comme sur les pages de configuration de
  Home Assistant

### Requirement: Inactive fields are drawn disabled

La carte SHALL dessiner comme desactives les champs dont la valeur n'a aucun
effet avec les valeurs affichees : ceux du pilotage du niveau quand il est
arrete, et la duree du boost quand le boost est arrete. Un interrupteur SHALL NOT
etre desactive par cette regle, et un champ desactive SHALL conserver sa valeur,
qui reste enregistree avec les autres.

#### Scenario: Pilotage du niveau de puissance desactive

- **WHEN** l'interrupteur du pilotage du niveau est sur arret
- **THEN** les champs de ce pilotage autres que l'interrupteur sont desactives,
  la regulation ne construisant aucun niveau tant que le pilotage est arrete

#### Scenario: Pilotage du niveau de puissance reactive

- **WHEN** l'interrupteur du pilotage du niveau est sur marche
- **THEN** les champs de ce pilotage sont de nouveau modifiables

#### Scenario: Boost apres hausse de consigne desactive

- **WHEN** l'interrupteur du boost apres hausse de consigne est sur arret
- **THEN** le champ de la duree du boost est desactive, la regulation ne
  construisant aucun boost et ne lisant donc pas cette duree

#### Scenario: Boost apres hausse de consigne reactive

- **WHEN** l'interrupteur du boost est sur marche et que le pilotage du niveau
  l'est aussi
- **THEN** le champ de la duree du boost est modifiable

### Requirement: Card reports the scope of the effective values

Chaque carte SHALL indiquer si les valeurs affichees proviennent de l'entree
globale ou d'une entree dediee au thermostat. La carte d'un thermostat SHALL
proposer une commande de changement de portee qui SHALL creer une entree dediee
en reprenant les valeurs effectives courantes, ou supprimer l'entree dediee pour
revenir a l'entree globale. Le changement de portee SHALL prendre effet
immediatement et SHALL NOT dependre de l'action d'enregistrement.

#### Scenario: Valeurs venant de l'entree globale

- **WHEN** un thermostat n'a pas d'entree dediee et que sa carte est affichee
- **THEN** la carte indique que les valeurs viennent de l'entree globale et les
  presente comme non modifiables tant que la portee n'a pas change

#### Scenario: Personnalisation d'un thermostat

- **WHEN** l'utilisateur demande a personnaliser un thermostat couvert par
  l'entree globale
- **THEN** une entree dediee est creee avec les valeurs effectives courantes et
  la carte devient modifiable

#### Scenario: Retour a l'entree globale

- **WHEN** l'utilisateur retire la personnalisation d'un thermostat
- **THEN** l'entree dediee est supprimee et la carte affiche de nouveau les
  valeurs de l'entree globale

#### Scenario: Aucune perte de valeur a la bascule

- **WHEN** l'utilisateur personnalise un thermostat sans avoir modifie aucune
  valeur au prealable
- **THEN** la regulation du thermostat continue avec les memes valeurs effectives

### Requirement: Reset action is available from the thermostat card

La carte de configuration d'un thermostat SHALL proposer une action de
reinitialisation qui invoque le service de reinitialisation existant sur le
thermostat concerne. L'action SHALL etre disponible uniquement dans la carte d'un
thermostat, jamais dans la carte de l'entree globale. Lorsque la reinitialisation
est refusee, la carte SHALL afficher le motif du refus.

#### Scenario: Reinitialisation acceptee

- **WHEN** le poele est a l'arret et que l'utilisateur active l'action de
  reinitialisation
- **THEN** le service de reinitialisation est appele sur le thermostat et un
  retour de succes est visible dans la carte

#### Scenario: Reinitialisation refusee

- **WHEN** le poele n'est pas dans un etat permettant la reinitialisation
- **THEN** la carte affiche le motif du refus et l'etat de la regulation reste
  inchange

#### Scenario: Carte de l'entree globale

- **WHEN** la carte de l'entree globale est affichee
- **THEN** elle ne propose aucune action de reinitialisation

### Requirement: Contribution text comes from the plugin

Chaque texte visible des cartes et des widgets SHALL etre fourni par
l'integration, avec un catalogue anglais comme base obligatoire et un catalogue
francais. La langue SHALL suivre celle selectionnee dans le dashboard, et une
langue inconnue SHALL retomber sur l'anglais.

Le titre d'une contribution SHALL etre une cle du catalogue, jamais un litteral.
Les deux sections de configuration SHALL partager le meme titre.

#### Scenario: Dashboard en francais

- **WHEN** le dashboard fonctionne en francais
- **THEN** les cartes et les widgets affichent leurs libelles et messages depuis
  le catalogue francais

#### Scenario: Titre de la section de configuration

- **WHEN** le menu d'un thermostat ou le menu general affiche la section du
  plugin
- **THEN** le titre affiche est un nom traduit, tire d'une cle du catalogue : un
  titre qui n'est pas une cle s'afficherait tel quel, et l'utilisateur lirait
  `contribution.config.title` au lieu d'un nom

#### Scenario: Langue inconnue

- **WHEN** la langue du dashboard n'a pas de catalogue correspondant dans
  l'integration
- **THEN** les cartes et les widgets affichent leurs textes depuis le catalogue
  anglais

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
