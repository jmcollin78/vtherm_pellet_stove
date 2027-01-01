# Tasks

## 1. Prerequis de dependance

- [x] 1.1 Relever l'exigence `vtherm_api` dans `manifest.json` de `>=0.7.0` a
      `>=0.13.1`, et declarer `vtherm_dashboard` dans `after_dependencies` avec
      `http`.
- [x] 1.2 Aligner `requirements_dev.txt` sur la meme version minimale.
- [x] 1.3 Mettre a jour le venv de developpement et verifier que
      `register_ui_plugin` y est disponible.
- [x] 1.4 Documenter dans `CHANGELOG.md` la montee de dependance et son motif.

## 2. Constantes et bornes partagees

- [x] 2.1 Ajouter dans `const.py` la constante du domaine du dashboard, les noms
      des trois commandes WebSocket, le chemin statique et le repertoire `www`.
- [x] 2.2 Y extraire les bornes numeriques du formulaire d'options sous forme de
      tables reutilisables, une entree par cle de configuration.
- [x] 2.3 Faire consommer ces tables par `build_options_schema` dans
      `config_flow.py`, sans changer les valeurs affichees.
- [x] 2.4 Ajouter un test verifiant que le formulaire et la validation des
      commandes utilisent les memes bornes.

## 3. Migration du capteur de diagnostic

- [x] 3.1 Ajouter la resolution de l'appareil du thermostat a partir du
      `unique_id` du VTherm, avec repli sur un appareil propre quand la
      resolution echoue.
- [x] 3.2 Rattacher `PelletDebugSensor` a cet appareil en conservant la cle de
      traduction `pellet_debug` et l'`unique_id`.
- [x] 3.3 Verifier sur une installation de test qu'une entite existante conserve
      son `entity_id` apres la mise a jour.
- [x] 3.4 Ajouter les tests de l'identite du capteur : appareil cible, repli, et
      stabilite de l'`entity_id` en migration.

## 4. Modele de configuration cote integration

- [x] 4.1 Creer `config_store.py` : resolution de l'entree effective d'un
      thermostat (dediee sinon globale) et de sa provenance.
- [x] 4.2 Y implementer la creation d'une entree dediee a partir des valeurs
      effectives, avec refus explicite si l'entree globale n'existe pas.
- [x] 4.3 Y implementer la suppression de l'entree dediee pour revenir a
      l'entree globale.
- [x] 4.4 Y implementer la validation d'un lot de valeurs a partir des bornes
      partagees, en retournant une erreur par champ fautif.
- [x] 4.5 Ajouter les tests du modele : resolution, provenance, bascule dans les
      deux sens, lot invalide, absence d'entree globale.

## 5. API WebSocket

- [x] 5.1 Creer `websocket_api.py` avec la commande de lecture des valeurs
      effectives et de leur provenance, reservee aux administrateurs.
- [x] 5.2 Y ajouter la commande d'enregistrement d'un lot, avec erreurs par
      champ alignees sur la spec.
- [x] 5.3 Y ajouter la commande de changement de portee, separee et a effet
      immediat.
- [x] 5.4 Enregistrer les trois commandes dans `async_setup` de `__init__.py`.
- [x] 5.5 Ajouter les messages d'erreur dans `translations/` et
      `strings.json`.
- [x] 5.6 Ajouter les tests des trois commandes, dont le refus non
      administrateur et la reponse d'erreur par champ.

## 6. Declaration du plugin UI

- [x] 6.1 Ajouter dans `__init__.py` le chemin statique vers `www/`, sans cache
      d'en-tetes, uniquement si le dashboard est charge.
- [x] 6.2 Y declarer le module avec une contrainte de version de dashboard et le
      retirer au dechargement de l'entree.
- [x] 6.3 Faire lire la version du manifeste pour construire l'URL du module.
- [x] 6.4 Ajouter les tests : enregistrement present avec dashboard, absence
      totale d'erreur et d'avertissement sans dashboard, retrait au dechargement.

## 7. Projet `ui/`

- [x] 7.1 Initialiser le projet Vite en mode bibliotheque, avec le SDK embarque
      et une sortie vers `custom_components/vtherm_pellet_stove/www`.
- [x] 7.2 Ecrire le point d'entree declarant les contributions aupres du SDK.
- [x] 7.3 Ecrire le widget de synthese : enumeration des thermostats en
      regulation pellet, tableau nom, phase, motif, echeance, taille pleine
      largeur, masquage si aucun poele.
- [x] 7.4 Ecrire le widget de diagnostic d'un thermostat, en lecture seule.
- [x] 7.5 Ecrire la carte de configuration partagee : champs issus des valeurs
      effectives, copie de travail locale, barre d'actions propre, appel des
      commandes de lecture et d'enregistrement.
- [x] 7.6 Y integrer le switch de portee a effet immediat, le rendu en lecture
      seule et le lien vers la carte globale quand les valeurs sont heritees.
- [x] 7.7 Ajouter l'action de reinitialisation a la seule carte de thermostat,
      avec retour de succes et affichage du motif de refus.
- [x] 7.8 Ecrire les catalogues de traduction du module, anglais obligatoire et
      francais.
- [x] 7.9 Ecrire les tests unitaires du module sur les parties sans rendu.
- [x] 7.10 Documenter dans `ui/README.md` la commande de build et la regle du
      bundle committe.

## 8. Bundle publie

- [x] 8.1 Compiler et committer `custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js`.
- [x] 8.2 Verifier que le bundle ne contient aucun import nu non resolu.
- [x] 8.3 Verifier qu'un rebuild local reproduit le fichier committe.

## 9. Verification fonctionnelle

> Grille de recette detaillee : `tech-docs/verification-dashboard.md`. Chaque
> tache ci-dessous y correspond a une section du meme numero.

- [x] 9.1 Verifier les quatre contributions dans un dashboard reel, avec le
      capteur retrouve par le chemin standard du SDK.
- [x] 9.2 Verifier le parcours complet d'edition : modification, refus de
      validation, annulation, enregistrement.
- [x] 9.3 Verifier la bascule de portee dans les deux sens, et l'invariance des
      valeurs effectives quand aucune modification n'a eu lieu.
- [x] 9.4 Verifier la reinitialisation : succes quand elle est permise, motif
      affiche quand elle est refusee.
- [x] 9.5 Verifier qu'aucune carte n'apparait quand le dashboard est absent, et
      que l'integration reste fonctionnelle.

## 10. Documentation

- [x] 10.1 Documenter les quatre cartes et le modele de portee dans
      `documentation/fr/`.
- [x] 10.2 Porter le meme contenu dans `documentation/en/`.
- [x] 10.3 Completer `tech-docs/` avec le contrat des commandes WebSocket et la
      regle du bundle committe.
- [x] 10.4 Mettre a jour `README.fr.md` et `README.md` : plus-value du dashboard
      et rupture du nom du capteur.
- [x] 10.5 Verifier la coherence entre le `CHANGELOG.md` et les specifs livrees.

## 11. Validation finale

- [x] 11.1 Executer la suite de tests complete et obtenir une absence de
      regression.
- [x] 11.2 Valider le changement OpenSpec.
- [x] 11.3 Relire le diff a la recherche d'identifiants de configuration ou de
      noms de commandes codes en dur hors de `const.py`.

## 12. Champs sans effet

- [x] 12.1 Ecrire dans `keys.ts` la regle pure qui dit quels champs n'ont aucun
      effet avec les valeurs affichees, en laissant l'interrupteur hors de
      l'ensemble des champs desactives.
- [x] 12.2 L'appliquer au rendu de chaque champ, en lisant le brouillon pour que
      la bascule de l'interrupteur prenne effet sans enregistrement.
- [x] 12.3 Ajouter les tests de la regle et du rendu : champs grises, interrupteur
      toujours actif, valeur conservee et enregistree.
- [x] 12.4 Documenter le comportement en francais et en anglais, et ajouter
      l'exigence correspondante a la specification du dashboard.
- [x] 12.5 Recompiler le bundle et reverifier l'absence d'import nu.

## 13. Mise en page et dependances de champs

- [x] 13.1 Ajouter aux deux widgets la marge interieure de la carte que le
      dashboard dessine autour d'eux, pour que leur titre soit a la meme distance
      du bord que celui d'un widget natif.
- [x] 13.2 Donner a la carte de configuration la largeur et la marge d'une
      section native, jusqu'a une largeur qui reste lisible.
- [x] 13.3 Etendre la regle des champs sans effet : la duree du boost est grisee
      tant que le boost est sur arret, en laissant l'interrupteur du boost actif.
- [x] 13.4 Ajouter les tests de la regle et du rendu pour la duree du boost.
- [x] 13.5 Mettre a jour la specification, la documentation FR/EN et le
      `CHANGELOG.md`, puis recompiler le bundle et valider le change.
