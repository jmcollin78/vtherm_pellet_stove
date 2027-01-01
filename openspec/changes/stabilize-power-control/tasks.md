# Tasks

## 1. Calcul de puissance

- [ ] 1.1 Adapter le mapping et la priorite du minimum sur le boost ; verifier
  les seuils de part et d'autre de -0,3 °C, la temperature absente, le boost
  et les decisions ON/OFF par des tests du mapper et du controleur.
- [ ] 1.2 Ajouter l'historique de pente 15 minutes avec minimum de 10 minutes ;
  verifier les mesures constantes, quantifiees, insuffisantes, expirees,
  invalides et les horodatages non croissants par des tests deterministes.
- [ ] 1.3 Normaliser les entrees du pilotage en Celsius sans modifier la
  regulation ON/OFF ; verifier les seuils d'ecart et les pentes equivalents
  en Celsius et Fahrenheit, ainsi que l'unite non prise en charge.

## 2. Delai, commandes et reprise

- [ ] 2.1 Separer niveaux demandes et commandes, appliquer le delai dans les
  deux sens et sa remise a zero sur changement effectif de consigne ; tester
  les bornes temporelles, la valeur zero, le boost, la baisse au minimum et
  les consignes inchangees ou modifiees.
- [ ] 2.2 Programmer et annuler la reevaluation differee sous le verrou du
  handler ; tester l'echeance sans mesure, l'annulation, OFF, la reprise ON,
  les modifications d'options et le retrait ou remplacement du handler.
- [ ] 2.3 Gerer les commandes et erreurs par cible sans indiquer une
  confirmation physique ; tester absence de cible, echec, succes partiel,
  reessai espace et non-repetition d'une valeur identique.
- [ ] 2.4 Persister et restaurer les reperes de commande et la consigne,
  conserver la compatibilite des anciens etats et proteger le Store contre
  un ancien handler ; tester redemarrage avant/apres echeance et changement
  de consigne pendant l'arret.

## 3. Configuration et documentation

- [ ] 3.1 Ajouter le delai aux champs partages, options et API WebSocket ;
  verifier les bornes 0 et 120, les valeurs invalides, la valeur par defaut
  des entrees existantes, les portees et la mise a jour a chaud.
- [ ] 3.2 Ajouter le champ, son aide et ses traductions FR/EN aux formulaires et
  cartes ; verifier affichage, validation et desactivation avec les tests UI.
- [ ] 3.3 Actualiser les guides FR/EN et la documentation technique : pente,
  delai, exception de consigne, minimum, boost, redemarrage et limites des
  commandes ; verifier la coherence des deux langues.

## 4. Verification d'ensemble

- [ ] 4.1 Rejouer une trace synthetique deterministe avec bruit de ±0,1 °C et
  consigne constante : verifier au plus six changements de niveau par heure
  pour un delai de 10 minutes, sans compter la commande initiale.
- [ ] 4.2 Executer les tests Python cibles, les tests UI, la verification de
  types et le build UI ; signaler tout blocage sans annoncer un succes non teste.
- [ ] 4.3 Valider le change en mode strict et examiner le diff complet ; si
  les donnees reelles du ticket sont fournies, rejouer la trace et comparer
  les resultats sans extrapoler aux autres installations.

## Workflow follow-up

- Synchroniser ou archiver le change apres implementation et validation acceptees.
