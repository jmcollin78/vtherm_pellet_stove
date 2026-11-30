# Design

## Context

Voir `proposal.md` — Why, et `specs/pellet-dashboard/spec.md` pour les exigences.

Contraintes structurantes relevees dans le code et les depots voisins :

- `vtherm_api` expose un registre de plugins UI depuis la version `0.11.0`
  (`api.register_ui_plugin`). Le venv de developpement local est en `0.8.0` :
  la fonction n'y existe pas, l'ecart doit etre traite avant toute execution.
- Le SDK du dashboard n'est pas servi par une import map : la page ne resout pas
  `@vtherm/dashboard-sdk` a l'execution. Le module doit donc embarquer le SDK.
- La CI du depot (`hacs.yml`, `pytest.yml`, `release.yml`) n'execute aucune etape
  Node, mais la release archive le repertoire du composant entier : un bundle
  present dans `www/` est publie sans etape supplementaire.
- `sensor.py` rattache aujourd'hui le capteur de diagnostic a un appareil propre
  au plugin (`vtherm_pellet_stove_<uid>`), alors que le SDK resout les entites
  d'un thermostat en cherchant l'appareil identifie par `versatile_thermostat`.
- `handler._resolve_options` resout l'option effective en mode exclusif : une
  entree dediee remplace entierement l'entree globale, il n'y a pas d'heritage
  partiel. Cette semantique est deja specifiee et n'est pas modifiee.
- L'entree globale est identifiee par `entry.unique_id == DOMAIN` sans cible de
  thermostat ; une entree dediee porte la cible `target == vtherm_uid`.
- `controller.get_debug_attributes()` publie deja la phase, la part de marche, le
  niveau, les durees, le boost, les garde-fous et la prochaine echeance : les
  widgets n'ont pas besoin d'une nouvelle donnee.
- `vtherm_dashboard` ne persiste pas la configuration d'un plugin tiers :
  `proposalChanges` n'a pas de cible de sauvegarde pour une contribution
  externe. Le depot dashboard n'est pas modifie par ce changement.

## Goals / Non-Goals

**Goals:**

- Rendre l'integration visible du dashboard sans creer de dependance dure.
- Garder une source unique de verite pour les valeurs effectives : le stockage
  des entrees de configuration, deja lu par la regulation.
- Conserver la validite de la configuration a travers deux chemins d'ecriture
  (formulaire d'options et cartes du dashboard) sans dupliquer les bornes.
- Permettre a une installation existante de migrer le capteur sans casser
  l'`entity_id`, l'`unique_id`, l'historique de registre ni les automatisations.

**Non-Goals:**

- Aucune evolution du schema de configuration : les cartes exposent exactement
  les options existantes.
- Aucune modification de la regulation, du controleur, du simulateur ni du
  service de reinitialisation.
- Aucune modification de `vtherm_dashboard`, ni de son SDK, ni de son protocole
  de sauvegarde.
- Aucune participation des cartes au flux de validation du dashboard : elles ne
  sont pas dans un brouillon, elles ecrivent elles-memes.
- Aucun test visuel automatise du rendu des cartes.

## Decisions

### Decision 1 — Le module du dashboard est embarque, pas resolu a l'execution

Le bundle est produit par un build en mode bibliotheque qui inclut le SDK dans
son propre artefact, et non en le declarant externe.

**Pourquoi** : la page du dashboard ne publie aucune import map, un import nu
echouerait dans le navigateur. Le precedent `vtherm_auto_start_stop` retient la
meme conclusion.

**Alternatives** :

- *SDK externe avec import map* : impossible sans modifier le dashboard.
- *Import par URL absolue depuis un chemin du dashboard* : cree un couplage a un
  chemin interne du dashboard, non contractuel.

**Consequences** : le SDK est duplique dans le bundle. Une montee de version du
SDK demande un rebuild, ce qui est acceptable puisque le bundle est committe.

### Decision 2 — Le bundle est committe dans `www/`

Le repertoire `ui/` porte ses sources et sa configuration, mais l'artefact
publie vit dans `custom_components/vtherm_pellet_stove/www/` et est versionne.

**Pourquoi** : aucune CI du depot n'installe Node ni ne compile. La release
archive le repertoire du composant, donc un bundle committe est publie sans
etape ajoutee. HACS installe ce meme contenu.

**Alternatives** :

- *Build en CI avant archive* : ajoute une chaine Node aux trois workflows pour
  un seul fichier de sortie, et rend la reproductibilite locale dependante d'un
  `npm ci`.
- *Servir les sources TypeScript* : le navigateur ne les execute pas.

**Consequences** : le bundle est relu en revue, et un oubli de rebuild est
detectable par comparaison du binaire committe avec une compilation locale. Un
controle de coherence est decrit dans les taches.

### Decision 3 — Le capteur de diagnostic rejoint l'appareil du thermostat

Le capteur est rattache a l'appareil du VTherm, resolu par l'`entity_id` du
`climate` du thermostat puis par le registre d'appareils. Le repli sur l'appareil
propre du plugin subsiste si la resolution echoue.

**Pourquoi** : le SDK ne connait qu'un seul chemin de decouverte, la paire
`versatile_thermostat` et l'identifiant de l'entree du thermostat. Sans ce
changement, aucune carte ne peut lire le diagnostic, et une jointure cote
navigateur fondee sur le prefixe de l'identifiant serait une dependance a un
detail d'implementation.

**Alternatives** :

- *Jointure JavaScript par prefixe d'identifiant* : fonctionne aujourd'hui, mais
  encode dans le front une convention interne et ne corrige pas le fait que le
  capteur n'appartient a aucune entite du thermostat.
- *Publier les valeurs en attributs du `climate`* : deplace la donnee hors du
  capteur de diagnostic et alourdit l'entite climat.

**Consequences** : l'`entity_id` et l'`unique_id` sont conserves, donc le
registre ne renomme pas l'entite et l'historique est preserve. Le nom affiche
derive desormais du nom du thermostat ; c'est une rupture acceptee et documentee
dans le delta de `runtime-state`.

### Decision 4 — Une API WebSocket interne porte la lecture et l'ecriture

Trois commandes explicites sont ajoutees : lire les valeurs effectives et leur
provenance, enregistrer un lot de valeurs, changer de portee. Toutes sont
reservees aux administrateurs.

**Pourquoi** : le dashboard ne persiste pas la configuration d'un plugin tiers et
ne transmet aucune valeur a une contribution externe. Seule l'integration
connait son schema. Un service ne peut pas retourner d'erreur par champ, alors
qu'une commande WebSocket le peut, ce qui permet d'afficher l'erreur au voisinage
du champ fautif.

**Alternatives** :

- *Service d'ecriture* : pas de retour structure, l'erreur n'atteint pas le champ.
- *Reutiliser le flux d'options standard* : demarre un parcours multi-etapes dans
  une fenetre, incompatible avec un formulaire en carte.
- *Etendre `vtherm_dashboard`* : modifie un depot tiers pour un besoin propre.

**Consequences** : l'integration porte un contrat qu'elle doit maintenir stable,
et le changement de portee cree ou supprime une entree de configuration.

### Decision 5 — Le changement de portee est une commande distincte et immediate

`set_scope` est separee de `save_config`, et son effet est immediat, hors du
brouillon de la carte.

**Pourquoi** : la commande a un effet de bord structurel (creation ou suppression
d'une entree de configuration, donc rechargement). La melanger a l'enregistrement
rendrait une action irreversible dependante d'un clic sur Enregistrer, et le
brouillon contiendrait un etat qui n'est pas une valeur.

**Alternatives** :

- *Portee dans le lot enregistre* : annuler une edition annulerait aussi un
  changement de portee, alors que la creation d'entree a deja eu lieu.
- *Commande polymorphe unique* : melange lecture et ecriture, et rend la
  validation conditionnelle plus difficile a exprimer.

**Consequences** : l'interface doit rendre explicite que la bascule prend effet
sans enregistrement, et les champs non modifiables tant que la portee est
globale.

### Decision 6 — Le changement de portee s'appuie sur les valeurs effectives

La creation d'une entree dediee copie les valeurs effectives resolues, y compris
quand elles provenaient de l'entree globale, et non les valeurs par defaut du
schema. Le retour a l'entree globale supprime l'entree dediee.

**Pourquoi** : la bascule ne doit pas modifier la regulation en cours. Copier les
valeurs effectives garantit que la premiere execution apres la bascule produit le
meme comportement, ce que la spec exige explicitement.

**Alternatives** :

- *Copier les valeurs par defaut* : changerait discretement la regulation d'un
  thermostat jusque-la couvert par l'entree globale.
- *Recopier l'entree globale dans l'entree dediee champ par champ au fil des
  futures modifications du global* : introduit un heritage partiel que la
  semantique actuelle exclut.

**Consequences** : si l'entree globale n'existe pas, le changement de portee est
refuse avec un motif explicite plutot que de creer une entree vide.

### Decision 7 — Les bornes de validation sont extraites dans `const.py`

Les bornes numeriques utilisees par le formulaire d'options sont declarees une
fois et consommees par le formulaire comme par la validation des commandes
WebSocket.

**Pourquoi** : deux chemins d'ecriture vers le meme stockage doivent appliquer la
meme regle. Sans extraction, une divergence silencieuse est probable : le
formulaire refuserait une valeur que la carte accepterait.

**Alternatives** :

- *Dupliquer les bornes dans `websocket_api.py`* : deux sources de verite.
- *Faire valider par le flux d'options* : incompatible avec une ecriture par lot.

**Consequences** : `config_flow.py` est modifie pour consommer les constantes.
L'egalite des bornes devient verifiable par un test.

### Decision 8 — Les cartes dessinent leur propre barre d'actions

Chaque carte declare qu'elle gere ses ecritures et affiche ses actions, plutot
que de s'appuyer sur la barre du dashboard.

**Pourquoi** : la barre du dashboard alimente un brouillon dont la sauvegarde ne
connait pas la configuration d'un plugin tiers. La carte doit donc posseder son
propre cycle modification/annulation/enregistrement sur une copie de travail
locale.

**Alternatives** :

- *Ecriture immediate a chaque saisie* : le precedent l'a fait, mais ici un lot de
  champs numeriques declencherait une ecriture par frappe et priverait
  l'utilisateur d'une annulation.
- *S'appuyer sur la barre du dashboard* : la sauvegarde est sans effet.

**Consequences** : le comportement de la carte differe de celui du precedent, ce
qui doit etre documente pour eviter une reprise erronee du modele.

### Decision 9 — La carte de l'entree globale n'offre pas l'action de reinitialisation

L'action de reinitialisation n'apparait que dans la carte d'un thermostat.

**Pourquoi** : le service de reinitialisation cible une entite `climate`. L'entree
globale n'en designe aucune ; l'afficher dans cette carte serait un bouton sans
cible.

**Alternatives** :

- *Reinitialiser tous les thermostats couverts* : action destructrice a effet
  multi-appareils, hors du perimetre de la demande.

**Consequences** : les deux cartes partagent leur corps mais pas leurs actions,
ce qui doit rester explicite dans les sources.

### Decision 10 — La liste des thermostats de la synthese est reimplementee cote module

L'enumeration des thermostats a partir des appareils est reecrite dans le module
plutot qu'importee du SDK.

**Pourquoi** : la fonction equivalente existe dans le code du dashboard mais n'est
pas exportee par le SDK. Un import depuis un chemin interne creerait un couplage
non contractuel, sensible a un remaniement du front.

**Alternatives** :

- *Importer depuis le chemin interne du dashboard* : couple le module a un
  fichier non public, absent des exports du paquet.
- *Lire les entites `climate` dont l'attribut de fonction vaut pellet* : melange
  la decouverte des thermostats et le filtrage metier, et n'exclut pas les
  thermostats sans appareil.

**Consequences** : environ quinze lignes dupliquees, sans dependance a un
symbole non exporte.

## Risks / Trade-offs

- **Le venv local ne fournit pas `register_ui_plugin`** (`0.8.0` contre
  `>=0.11.0`) → remonter la dependance et le venv en premiere tache, avant toute
  execution du chemin d'enregistrement ; sans cela le module ne se charge jamais
  et les cartes restent invisibles sans erreur evidente.
- **Bundle committe et sources qui divergent** → verifier le bundle par un
  rebuild local et comparer avant chaque livraison ; documenter la commande dans
  `ui/README`.
- **Rupture du nom affiche du capteur** → rupture acceptee et documentee ; ne pas
  la presenter comme un correctif invisible dans le journal des versions.
- **Le SDK embarque alourdit le module** → taille moderee pour un fichier unique,
  servie depuis le disque local ; `cache_headers=False` evite de servir une
  version perimee apres mise a jour.
- **Ecriture par lot et regulation concurrente** → l'ecriture passe par le meme
  stockage que la regulation ; un rechargement de l'entree apres enregistrement
  est attendu, et la carte relit les valeurs effectives plutot que de les deduire
  de sa saisie.
- **Le module suppose un contrat de commandes stable** → noms de commandes et
  formes de reponse figes dans `const.py`, couverts par des tests de
  non-regression.
- **Appareil du thermostat absent au premier demarrage** → repli sur l'appareil
  propre ; le capteur n'est jamais omis, mais il reste invisible du SDK jusqu'a
  une recreation. Risque residuel documente.
- **Portee globale sans entree globale** → la bascule est refusee avec un motif
  explicite, plutot que de creer une configuration vide.

## Migration Plan

1. Remonter `vtherm_api` a `>=0.13.1` et mettre a jour le venv de developpement.
2. Livrer `const.py`, `sensor.py` et la migration du capteur : verifier qu'un
   `entity_id` existant est conserve sur une installation de test.
3. Livrer les commandes WebSocket et `config_store.py`, sans dependance a
   l'interface.
4. Livrer la declaration du plugin et le bundle, puis verifier l'absence
   d'erreur quand le dashboard est absent.
5. Documentation FR/EN et technique.

**Retour arriere** : retirer la declaration du plugin suffit a faire disparaitre
les cartes sans toucher aux entites ; le capteur deplace reste sur l'appareil du
thermostat, ce qui ne degrade aucune fonction existante. Les entrees dediees
creees par les cartes sont des entrees de configuration ordinaires, supprimables
par l'interface de Home Assistant.
