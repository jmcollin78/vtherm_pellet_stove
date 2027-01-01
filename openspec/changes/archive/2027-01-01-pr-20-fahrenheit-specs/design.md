# Design

## Context

Voir [proposal.md](proposal.md) pour la motivation et [les deltas de specs](specs/) pour le contrat vise. La PR #20 convertit les reglages de configuration et les entrees de regulation en Celsius. Depuis la stabilisation de puissance, le handler alimente aussi l'historique local avec la temperature courante avant que le controleur choisisse un niveau ; les exigences et tests existants ne couvrent pas encore l'equivalence Fahrenheit de ces cas limites.

## Goals / Non-Goals

**Goals:**

- Verifier l'equivalence de bout en bout pour les decisions d'hysteresis, la limite de securite, les niveaux de puissance, le minimum prioritaire et la pente stabilisee.
- Convertir les observations de la tache 4.4 en exigences de reference et conserver des resultats de test reproductibles.

**Non-Goals:**

- Modifier les seuils, les regles ON/OFF ou les unites de stockage.
- Changer le calcul du poele pour compenser une mesure capteur erronnee.
- Traiter les marqueurs TODO de la documentation utilisateur francaise, qui ne sont pas necessaires a cette verification des specs.

## Decisions

### Comparer les chemins Celsius et Fahrenheit au niveau du handler

Les cas d'equivalence utilisent le handler avec des entrees en Celsius puis les valeurs converties equivalentes en Fahrenheit. Cela couvre la conversion effectuee a la frontiere d'integration, avant les decisions du controleur et les echantillons de pente. Des tests unitaires directs du mapper restent utiles pour isoler ses seuils, mais ne remplacent pas cette comparaison de bout en bout.

Alternative ecartee : tester uniquement `PowerMapper` avec des nombres en Celsius. Le mapper n'a pas d'unite d'entree et ne peut donc pas detecter une conversion absente ou incorrecte dans le handler.

### Exerciser explicitement les frontieres et la priorite

La matrice couvre les ecarts de 0.3 °C, 1 °C et 2 °C, les seuils de pente de 0.2 °C/h et 0.3 °C/h, et un boost actif avec un depassement strict de 0.3 °C. Le cas a 0.3 °C/h utilise quatre niveaux, pour que les branches juste sous le seuil et au seuil produisent des index distincts. Le cas de boost verifie a la fois la decision ON maintenue et la demande de niveau minimal. Les paires Fahrenheit utilisent les conversions exactes des memes grandeurs.

Alternative ecartee : verifier uniquement un point interieur du mapping. Cela ne detecterait pas les differences d'arrondi qui changent une branche au seuil.

### Calculer la pente depuis des historiques equivalents

Le test de pente injecte deux lectures espacees de 12 minutes en Celsius puis leurs equivalents Fahrenheit dans deux handlers neufs. Le resultat compare la pente calculee depuis les lectures normalisees et l'index choisi. Une valeur de pente isolee passee par VTherm ne suffit pas a verifier ce chemin, car le handler utilise l'historique local de temperature pour le mapping.

Alternative ecartee : tester `TemperatureHistory` avec une serie Celsius seulement, ce qui ne couvre pas la conversion Fahrenheit en amont de l'echantillonnage.

## Risks / Trade-offs

- [Arrondis flottants a une frontiere] → Utiliser des paires Celsius/Fahrenheit equivalentes et verifier le meme index et la meme raison, pas une egalite exacte de flottants intermediaires.
- [Une suite verte peut couvrir seulement un point interieur] → Garder des cas parametres sur les limites du mapping, la priorite au boost et une pente historique ; executer les tests cibles de handler, configuration et API.
- [Test logiciel pris pour une garantie materielle] → Les resultats etablissent uniquement l'equivalence des decisions et commandes logicielles ; ils ne prouvent pas la temperature reelle ni l'etat physique du poele.
