# Tasks

## 1. Prerequis de dependance

- [ ] 1.1 Relever l'exigence `vtherm_api` dans `manifest.json` de `>=0.7.0` a
      `>=0.13.1`, et declarer `vtherm_dashboard` dans `after_dependencies` avec
      `http`.
- [ ] 1.2 Aligner `requirements_dev.txt` sur la meme version minimale.
- [ ] 1.3 Mettre a jour le venv de developpement et verifier que
      `register_ui_plugin` y est disponible.
- [ ] 1.4 Documenter dans `CHANGELOG.md` la montee de dependance et son motif.

## 2. Constantes et bornes partagees

- [ ] 2.1 Ajouter dans `const.py` la constante du domaine du dashboard, les noms
      des trois commandes WebSocket, le chemin statique et le repertoire `www`.
- [ ] 2.2 Y extraire les bornes numeriques du formulaire d'options sous forme de
      tables reutilisables, une entree par cle de configuration.
- [ ] 2.3 Faire consommer ces tables par `build_options_schema` dans
      `config_flow.py`, sans changer les valeurs affichees.
- [ ] 2.4 Ajouter un test verifiant que le formulaire et la validation des
      commandes utilisent les memes bornes.

## 3. Migration du capteur de diagnostic

- [ ] 3.1 Ajouter la resolution de l'appareil du thermostat a partir du
      `unique_id` du VTherm, avec repli sur un appareil propre quand la
      resolution echoue.
- [ ] 3.2 Rattacher `PelletDebugSensor` a cet appareil en conservant la cle de
      traduction `pellet_debug` et l'`unique_id`.
- [ ] 3.3 Verifier sur une installation de test qu'une entite existante conserve
      son `entity_id` apres la mise a jour.
- [ ] 3.4 Ajouter les tests de l'identite du capteur : appareil cible, repli, et
      stabilite de l'`entity_id` en migration.

## 4. Modele de configuration cote integration

- [ ] 4.1 Creer `config_store.py` : resolution de l'entree effective d'un
      thermostat (dediee sinon globale) et de sa provenance.
- [ ] 4.2 Y implementer la creation d'une entree dediee a partir des valeurs
      effectives, avec refus explicite si l'entree globale n'existe pas.
- [ ] 4.3 Y implementer la suppression de l'entree dediee pour revenir a
      l'entree globale.
- [ ] 4.4 Y implementer la validation d'un lot de valeurs a partir des bornes
      partagees, en retournant une erreur par champ fautif.
- [ ] 4.5 Ajouter les tests du modele : resolution, provenance, bascule dans les
      deux sens, lot invalide, absence d'entree globale.

## 5. API WebSocket

- [ ] 5.1 Creer `websocket_api.py` avec la commande de lecture des valeurs
      effectives et de leur provenance, reservee aux administrateurs.
- [ ] 5.2 Y ajouter la commande d'enregistrement d'un lot, avec erreurs par
      champ alignees sur la spec.
- [ ] 5.3 Y ajouter la commande de changement de portee, separee et a effet
      immediat.
- [ ] 5.4 Enregistrer les trois commandes dans `async_setup` de `__init__.py`.
- [ ] 5.5 Ajouter les messages d'erreur dans `translations/` et
      `strings.json`.
- [ ] 5.6 Ajouter les tests des trois commandes, dont le refus non
      administrateur et la reponse d'erreur par champ.

## 6. Declaration du plugin UI

- [ ] 6.1 Ajouter dans `__init__.py` le chemin statique vers `www/`, sans cache
      d'en-tetes, uniquement si le dashboard est charge.
- [ ] 6.2 Y declarer le module avec une contrainte de version de dashboard et le
      retirer au dechargement de l'entree.
- [ ] 6.3 Faire lire la version du manifeste pour construire l'URL du module.
- [ ] 6.4 Ajouter les tests : enregistrement present avec dashboard, absence
      totale d'erreur et d'avertissement sans dashboard, retrait au dechargement.

## 7. Projet `ui/`

- [ ] 7.1 Initialiser le projet Vite en mode bibliotheque, avec le SDK embarque
      et une sortie vers `custom_components/vtherm_pellet_stove/www`.
- [ ] 7.2 Ecrire le point d'entree declarant les contributions aupres du SDK.
- [ ] 7.3 Ecrire le widget de synthese : enumeration des thermostats en
      regulation pellet, tableau nom, phase, motif, echeance, taille pleine
      largeur, masquage si aucun poele.
- [ ] 7.4 Ecrire le widget de diagnostic d'un thermostat, en lecture seule.
- [ ] 7.5 Ecrire la carte de configuration partagee : champs issus des valeurs
      effectives, copie de travail locale, barre d'actions propre, appel des
      commandes de lecture et d'enregistrement.
- [ ] 7.6 Y integrer le switch de portee a effet immediat, le rendu en lecture
      seule et le lien vers la carte globale quand les valeurs sont heritees.
- [ ] 7.7 Ajouter l'action de reinitialisation a la seule carte de thermostat,
      avec retour de succes et affichage du motif de refus.
- [ ] 7.8 Ecrire les catalogues de traduction du module, anglais obligatoire et
      francais.
- [ ] 7.9 Ecrire les tests unitaires du module sur les parties sans rendu.
- [ ] 7.10 Documenter dans `ui/README.md` la commande de build et la regle du
      bundle committe.

## 8. Bundle publie

- [ ] 8.1 Compiler et committer `custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js`.
- [ ] 8.2 Verifier que le bundle ne contient aucun import nu non resolu.
- [ ] 8.3 Verifier qu'un rebuild local reproduit le fichier committe.

## 9. Verification fonctionnelle

- [ ] 9.1 Verifier les quatre contributions dans un dashboard reel, avec le
      capteur retrouve par le chemin standard du SDK.
- [ ] 9.2 Verifier le parcours complet d'edition : modification, refus de
      validation, annulation, enregistrement.
- [ ] 9.3 Verifier la bascule de portee dans les deux sens, et l'invariance des
      valeurs effectives quand aucune modification n'a eu lieu.
- [ ] 9.4 Verifier la reinitialisation : succes quand elle est permise, motif
      affiche quand elle est refusee.
- [ ] 9.5 Verifier qu'aucune carte n'apparait quand le dashboard est absent, et
      que l'integration reste fonctionnelle.

## 10. Documentation

- [ ] 10.1 Documenter les quatre cartes et le modele de portee dans
      `documentation/fr/`.
- [ ] 10.2 Porter le meme contenu dans `documentation/en/`.
- [ ] 10.3 Completer `tech-docs/` avec le contrat des commandes WebSocket et la
      regle du bundle committe.
- [ ] 10.4 Mettre a jour `README.fr.md` et `README.md` : plus-value du dashboard
      et rupture du nom du capteur.
- [ ] 10.5 Verifier la coherence entre le `CHANGELOG.md` et les specifs livrees.

## 11. Validation finale

- [ ] 11.1 Executer la suite de tests complete et obtenir une absence de
      regression.
- [ ] 11.2 Valider le changement OpenSpec.
- [ ] 11.3 Relire le diff a la recherche d'identifiants de configuration ou de
      noms de commandes codes en dur hors de `const.py`.
