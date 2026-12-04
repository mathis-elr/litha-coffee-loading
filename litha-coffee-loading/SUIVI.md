# Suivi de réalisation — Litha Coffee Loading

Le [cahier des charges](../cahier-des-charges-litha-coffee-loading.md) fixe le périmètre et les neuf exigences du défi. Ce document sert à suivre le travail restant. Une tâche est cochée après vérification de son résultat.

## 1. Cadrage et base fonctionnelle

- [x] **T01 — Relever les exigences et écrire la recette.** Les neuf obligations du défi ont un contrôle associé dans le cahier des charges.
- [x] **T02 — Faire démarrer le projet localement.** La démo fonctionne avec `npm start`. Le serveur local a été vérifié sur le port 4173.
- [x] **T03 — Valider la modale avec la machine CSS.** Les deux modes s’ouvrent automatiquement, aboutissent à « Café prêt » et la modale peut se fermer. La page autour a été retirée. Le mode à durée inconnue utilise `?mode=indeterminate`.
- [x] **T04 — Identifier la référence de départ et vérifier l’accès à Three.js.** Référence validée par Mathis le 3 décembre 2026. **JURA GIGA W10 Diamond Silver (EA), réf. 15549**, vendue par Litha Espresso. La consultation du paquet Three.js sur le registre npm a réussi. Le paquet reste à ajouter au projet.
- [ ] **T05 — Identifier les accès de publication.** Identifier le membre ou l’organisation qui publiera le paquet npm, vérifier le nom du paquet et choisir l’hébergeur de la démo. La démo utilise le même composant que le paquet. Cette tâche peut avancer en parallèle de la 3D.

## 2. Modélisation Blender et intégration Three.js

- [x] **T06 — Préparer Blender portable et valider un rendu fixe.** Télécharger l’archive officielle Windows x64 dans un dossier de travail et vérifier le lancement en arrière-plan. À partir des dimensions JURA de 32 × 49 × 49,6 cm (largeur × hauteur × profondeur), placer la coque, les deux bacs, l’écran, la buse, le plateau et le verre. **Validation** — Un premier rendu Blender, comparé à la photo officielle sous un angle similaire, reproduit les proportions et montre ensemble grains, écran, buse et verre. Vérifier le cadrage au format de la popup sur téléphone.
- [x] **T07 — Affiner le modèle dans Blender et l’exporter.** Travailler les séparations de panneaux, les reflets de la façade argentée, la vitre de l’écran, le plastique des bacs, les grains immobiles et le verre. Séparer la surface d’écran et le point de sortie du café. **Validation** — Le fichier source `.blend` est modifiable, le `.glb` s’ouvre et contient les pièces, proportions et matériaux attendus.
- [x] **T08 — Intégrer le modèle Three.js et animer le café.** Installer Three.js, importer le `.glb` dans la popup avec `GLTFLoader`, puis ajuster caméra, reflets et transparences à partir du rendu Blender. Brancher le filet, le niveau, la crema et l’écran sur l’état du loader. **Validation** — Les deux modes progressent correctement et la buse et le verre restent lisibles sur téléphone. À 50 %, le niveau est à mi-hauteur utile. Sur `finish()`, le verre atteint son niveau final, le filet s’arrête et l’écran affiche « Café prêt ».
- [x] **T09 — Vérifier l’affichage de secours et la fermeture.** Afficher la modale immédiatement avec la version CSS. Lors du passage à la 3D, conserver le niveau en cours et garder le mode CSS si le modèle ou le moteur échoue. Respecter les animations réduites. **Validation** — Un import tardif après fermeture ne rouvre pas le loader. Le rendu s’arrête à la fermeture et les ressources sont libérées au démontage.

## 3. Vérification et distribution

- [ ] **T10 — Vérifier l’expérience de bout en bout.** Tester les deux modes, l’arrêt, la relance, le clavier, un écran de 320 px, un zoom à 200 % et les animations réduites. Mesurer le poids du rendu initial et celui de la 3D.
- [ ] **T11 — Préparer la documentation et le paquet.** Définir les points d’entrée JavaScript et CSS. Documenter l’installation, les deux modes, la fermeture, les erreurs, les options et les crédits. Installer l’archive créée avec `npm pack` dans un projet JavaScript vierge.
- [ ] **T12 — Publier et vérifier les liens.** Mettre la démo en ligne, publier la version npm, installer le paquet depuis le registre et tester les deux modes de la démo en navigation privée. Déposer les URL dans l’espace équipe.

## Décisions et informations attendues

| Sujet | Proposition et état | Moment où il faut trancher |
|---|---|---|
| Référence visuelle | **Validée.** JURA GIGA W10 Diamond Silver (EA). Un espresso en verre, appareil noir et argent, identité Litha dans la modale et sur l’écran du loader. [Fiche JURA](https://fr.jura.com/fr/produits-professional/machine-automatique-a-cafe/giga-w10-diamond-silver-ea-15549) · [Galerie Litha](https://www.litha-espresso.fr/boutique/machines-a-grains/114-machine-a-grains-giga-w10-diamond-silver-ea.html) · [Photo de référence](https://www.litha-espresso.fr/boutique/255-home_default/machine-a-grains-giga-w10-diamond-silver-ea.jpg) | Les références disponibles suffisent à T06. |
| Outil de modélisation | **Validé.** Blender officiel portable pour la source `.blend` et l’export `.glb`. Three.js pour le rendu web et les animations. [Version portable Windows](https://docs.blender.org/manual/en/dev/getting_started/installing/windows.html) | Blender 4.5.9 LTS portable vérifié et utilisé en arrière-plan pour T06. |
| Compte et nom npm | Identifier le membre ou l’organisation qui publiera et vérifier l’accès avant le rendu. Le nom actuel du projet est provisoire. | Avant T11 pour fixer le nom et avant T12 pour publier. |
| Hébergement et dépôt | Utiliser l’hébergement statique de l’équipe, ou choisir un hébergement de démo si elle n’en a pas. Identifier la personne qui peut déposer les liens auprès des organisateurs. | Avant T12. |

## Bilan T06 — 3 décembre 2026

[Premier rendu fixe](design/GIGA-W10.png) · [Scène Blender modifiable](design/GIGA-W10.blend)

Blender 4.5.9 LTS portable, Cycles, 1 200 × 1 200 px. Ouvrir la scène et utiliser F12 pour retrouver le rendu. La scène a été rouverte et vérifiée sans dépendance externe.

Comparaison avec les [photos Litha](https://www.litha-espresso.fr/boutique/machines-a-grains/114-machine-a-grains-giga-w10-diamond-silver-ea.html) de face et de trois quarts. La silhouette, les deux trémies et la largeur du distributeur reprennent les proportions visibles. Les détails sont estimés sur photo. Le léger décalage de caméra montre le flanc droit. Un seul verre reçoit les deux filets. Le lettrage Litha et la progression fixe à 65 % sont provisoires.

Contrôle par rendu à 245 × 198 px, équivalent à la zone de scène sur un écran de 324 px. Tout rentre mais le pourcentage est trop petit sur la machine seule. Conserver une progression lisible en HTML. Tester sur téléphone après intégration.

## Bilan T07 à T09 — 3 décembre 2026

La GIGA W10 s’affiche dans la modale locale. Lancer `npm ci`, puis `npm start` depuis le dossier du composant. La démo s’ouvre sur http://127.0.0.1:4173/. Ajouter `?mode=indeterminate` pour voir le chargement à durée inconnue.

- Le [GLB Draco](assets/giga-w10.glb) pèse 324 Ko et contient 79 887 triangles, contre 381 391 pour le premier modèle Blender. Ce poids exclut Three.js et le décodeur Draco.
- La [copie Blender pour le web](design/GIGA-W10-web.blend) contient des bacs et un verre simplifiés. Le modèle de rendu original est conservé. Le script [d’export](design/export-web.py) régénère la copie et le GLB à partir de l’original.
- Le niveau du café, la crema, les filets et le texte de l’écran suivent l’état du loader. L’interface HTML porte la progression accessible.
- Chrome a été testé en format mobile de 320 et 390 px. Les deux modes, la fermeture au clavier, la reprise après fermeture, la destruction, l’animation réduite et le secours CSS en cas d’échec du GLB ont été vérifiés.

La première image WebGL a demandé environ 7 secondes dans Chrome en rendu logiciel lors des essais locaux. Le loader CSS s’affiche pendant cette attente. Mesurer le délai et la fluidité sur un vrai téléphone en T10. Les reflets et l’épaisseur apparente du verre sont encore à affiner.

## Ajustement de la modale — 3 décembre 2026

La machine occupe le centre de la modale au fond transparent. Son écran affiche la progression et le message de fin. Le bouton marche/arrêt sur l’écran ferme la modale, tout comme Échap. Les informations de chargement restent accessibles aux lecteurs d’écran. Le secours CSS reprend cette présentation.

Le dessin du canvas suit la densité de l’écran jusqu’à 2×, dans la limite de 1,4 million de pixels. Le GLB de 324 Ko est identique. Cadrage contrôlé dans Chrome à 663 × 730, 320 × 610 et 568 × 280 px.

## Grains mobiles et progression continue — 3 décembre 2026

La version WebGL remplace le dessin CSS au démarrage. La modale s’ouvre quand la scène est prête. Si WebGL ou le fichier échoue, elle peut afficher un message d’erreur et se fermer avec son bouton ou Échap.

Le verre, les filets et la barre d’écran utilisent le même niveau interpolé entre deux valeurs de progression. Le lecteur d’écran reçoit la valeur réelle. La préférence pour les animations réduites désactive l’interpolation et les filets, et la fin affiche « Café prêt ».

Les grains du navigateur sont des instances 3D avec sillons et teintes variées. Le bac gauche est sollicité et ses grains se tassent vers le bas. Le bac droit conserve sa réserve. Ce mouvement est animé pour le cadrage de la modale. Le modèle Blender garde son rendu fixe. L’export du châssis exclut les anciens grains et le GLB passe à 196 Ko, hors Three.js, décodeur et génération des grains.

## Bacs à grains en volume — 4 décembre 2026

Les bacs WebGL sont remplis de plusieurs couches de grains 3D instanciés. Les interstices laissent voir des grains plus en retrait. Le cylindre brun de remplissage a été retiré du rendu web. Les grains de façade conservent leurs sillons. Les grains intérieurs ont une géométrie plus légère. Le bac gauche se tasse pendant la préparation et le GLB de la machine reste identique.

## Phase d’amélioration — Interaction et réalisme

Les effets et les commandes de cette phase sont intégrés à la démo. Les mesures comparatives et la validation sur un téléphone physique restent à faire.

### Liste des tâches

- [ ] **T13 — Définir la séquence de préparation.** Décrire les états visibles sur l’écran de la machine, de la mouture au café prêt. Faire correspondre le tassement des grains à la mouture, le bruit de la pompe et les filets à l’extraction, puis laisser retomber les ondulations. Le pourcentage suit les données du produit hôte. Si le chargement se termine tôt, la scène rejoint proprement l’état final. S’il dure longtemps, prévoir un état calme sans poursuite artificielle de l’extraction.
- [ ] **T14 — Rendre l’écran tactile utilisable.** Proposer Espresso et Café long sur l’écran de la machine dans la démo, avec un accès au clavier. Faire correspondre le choix au niveau final, à la durée visuelle de l’extraction et à la crema. Prévoir un choix par défaut ou transmis par JavaScript pour que le loader intégré démarre directement. Garder la boisson choisie pendant son cycle. Reporter le cappuccino à une seconde étape, car le lait demande une animation et un volume dédiés.
- [ ] **T15 — Rendre l’écoulement et la surface plus naturels.** Donner de petites variations aux filets. Générer des ondulations amorties là où ils touchent le café, déplacer légèrement la crema autour de ces points et faire monter le ménisque le long du verre. Faire suivre la surface et les impacts à la montée du niveau. Valider que la surface se calme lorsque les filets s’arrêtent, y compris si le niveau change rapidement.
- [ ] **T16 — Trouver et sélectionner des sons réels.** Écouter et comparer plusieurs enregistrements de machines automatiques. Chercher des prises séparées de mouture, de pompe et de café qui tombe dans un verre, avec des attaques et des fins exploitables, peu de bruit de fond et une acoustique cohérente. Garder les références et confirmer les conditions de redistribution dans le paquet avant de retenir un son. Comparer les clips choisis en situation à partir d’un montage court. Une prise réelle de la machine ou d’un modèle proche est l’option privilégiée.
- [ ] **T17 — Intégrer le son au cycle.** Charger les clips courts seulement après activation volontaire du son. Donner à la mouture une attaque identifiable, laisser la pompe sous le filet et faire évoluer le bruit d’impact à mesure que le verre se remplit. Prévoir un contrôle discret sur l’écran de la machine et régler les volumes ensemble. Vérifier la coupure propre à la fermeture, à la mise en sourdine ou lorsque l’onglet est masqué.
- [x] **T18 — Ajouter une vapeur discrète.** Faire apparaître quelques volutes fines au-dessus du verre une fois qu’il contient du café. Les maintenir après « Café prêt » jusqu’à la fermeture de la modale. Masquer cet effet si les animations sont réduites.
- [ ] **T19 — Mesurer et valider la version enrichie.** Comparer le premier affichage et la fluidité avant et après ajout des effets, à taille réelle sur ordinateur et sur un téléphone. Vérifier que la boisson par défaut démarre seule, que la version muette ne télécharge aucun son et que l’arrêt coupe audio et animation. Rejouer les deux modes, le clavier et la réduction des animations. Mesurer séparément le chargement initial et les ressources optionnelles.

### Ordre proposé et arbitrages

Faire les premières mesures de T10 sur la démo actuelle. Définir ensuite la séquence et l’écran (T13–T14), puis soigner l’extraction (T15) pendant la recherche audio (T16). Intégrer le son et la vapeur (T17–T18) sur ce cycle, puis comparer les résultats (T19). Les tâches de documentation et de publication T11–T12 restent à faire.

- **Interaction.** L’écran de démo sert à choisir une boisson et peut proposer de rejouer après « Café prêt ». Le composant reste utilisable comme indicateur de chargement automatique dans un autre site.
- **Rendu.** Commencer par une surface 3D déformée localement et quelques variations des filets. La simulation complète des liquides et la vapeur volumétrique feraient monter le coût de rendu. Animer les fines volutes tant que le café prêt est affiché et arrêter leur rendu à la fermeture ou lorsque l’onglet est masqué.
- **Son.** Le nombre de clips et leur taille comptent davantage que les commandes audio. Viser trois prises mono courtes et compressées, chargées à la demande. Renoncer à un clip s’il ne s’accorde pas aux autres ou si ses conditions de redistribution sont incertaines.
- **Priorité visuelle.** Soigner la réaction du café au point d’impact et le ralentissement progressif de l’extraction. Ajouter ensuite une dernière goutte discrète et un retour de l’écran à « Café prêt », sans attente imposée au produit hôte.

### Ajustements après essai du 4 décembre

- L’écran place Espresso et Café long sur une rangée dédiée, avec deux icônes de tasse et un focus clavier intérieur.
- Le verre vide est plus visible. Son opacité rejoint celle du modèle d’origine pendant les premiers 13 % du remplissage.
- La démo démarre la mouture dès la sélection et la laisse durer environ 1,3 seconde. Le son reste optionnel. À la fin, le débit baisse et le son de la pompe ralentit et s’atténue.
- Trois gouttes terminent l’extraction et soulèvent de petites ondulations. Les volutes restent visibles sur le café prêt jusqu’à la fermeture.

### Écran, verre et mouture — 4 décembre 2026

- Le logo est réduit. L’écran propose Espresso, Double espresso, Café long et Americano en quatre cartes illustrées. Sur les petits écrans, les cartes s’agrandissent à côté de la machine ou sous celle-ci. Chaque boisson a son niveau de remplissage et son épaisseur de crema. Son nom apparaît sur la machine pendant la préparation.
- Une anse en verre est fixée sur le côté droit du verre dans la scène web. Quatre gouttes terminent l’extraction, à intervalles croissants.
- La mouture utilise un extrait d’une machine automatique. La pompe et l’écoulement conservent le mix validé. Voir les [crédits audio](assets/sound/CREDITS.md).

### Tasse en céramique et arrivée de la machine — 4 décembre 2026

- La tasse et l’anse passent à une céramique émaillée vert sauge. Le niveau du café et les ondulations se voient par l’ouverture de la tasse.
- Les quatre dernières gouttes restent plus longtemps visibles en chute et partent à des intervalles plus espacés.
- Au démarrage de la démo, la caméra arrive légèrement de trois quarts et la lumière monte progressivement pendant 780 ms. Les commandes restent actives pendant le mouvement. La préférence pour les animations réduites affiche directement le cadrage final.

### Démo à la première personne

- Retour au verre transparent avec anse. La lumière ambrée sous la buse éclaire la tasse et la zone des gouttes.
- Le menu de démo montre Espresso, Cappuccino et Cold Brew. Le cappuccino ajoute un filet de lait et une couche de mousse. Le Cold Brew sert le café sur des glaçons et coupe la vapeur. Les anciennes boissons restent disponibles par l’API du composant.
- Une main confirme le toucher et un poignet se lève brièvement si la préparation dure encore. La montre affiche le temps écoulé depuis le choix. Ces gestes sont absents en mouvement réduit.
- L’écran sépare l’étape de préparation du pourcentage. Le bouton « Rejouer » ramène au choix de la boisson sans recharger.

### Ajustements après essai

- Le Café long remplace le Cold Brew. Le verre transparent et les gouttes ralenties sont conservés.
- L’écran montre le pourcentage et la barre. En mode indéterminé, un segment se déplace pendant l’attente.
- Le premier filet démarre sur la fin de la mouture. Les deux sons se superposent pendant ce passage.
- La main qui touche l’écran est retirée. Le poignet entre dans le cadre avec un bracelet ajusté et une montre qui affiche l’heure locale. Le survol des cartes souligne les contours et le texte.
- La caméra part d’un angle plus ouvert et le reflet sur la façade accompagne le mouvement de démarrage.

- Le cadran affiche le jour, l’heure et une ligne de progression. Un soupir humain accompagne le moment où le poignet se stabilise quand l’audio est activé.
- Le niveau du café suit le débit cumulé. La montée ralentit en fin d’extraction et atteint le même niveau final.

### Studio, exploration et souffle

- La machine repose sur un plan de travail avec ombre de contact. L’éclairage ambré monte au premier filet et la caméra revient vers le verre quand la préparation commence.
- Les trois vues de sélection **Face**, **Trémies** et **Verre** ont été essayées dans Chrome en portrait et en paysage, avec choix de la boisson au clavier et à la souris.
- Le souffle de la montre utilise une nouvelle prise nasale sous CC0, avec des fondus courts et une queue atténuée. La provenance et le montage sont consignés dans les [crédits audio](assets/sound/CREDITS.md).

### Recette du paquet local

- Le paquet ESM fournit le CSS, les types, le GLB, le décodeur Draco et les médias nécessaires. La [documentation](README.md) décrit les deux modes, la personnalisation et le démontage.
- L’archive créée avec `npm pack` a été installée dans un projet Vite indépendant. Le build servi sous `/recette/` charge la 3D et ses ressources. L’import sous Node sans DOM a également été vérifié.
- Dans Chrome, la modale affiche la progression avant l’arrivée du modèle. La fermeture au clavier rend le focus, et la progression reste visible en cas d’échec du GLB. La publication sur le registre et l’hébergement de la démo publique restent à faire.

### Démarrage directement en 3D

- La vue **Verre** est présélectionnée à l’ouverture et au rejeu. La maquette CSS a été retirée. Le texte et les commandes de secours n’apparaissent qu’en cas d’échec de la 3D.
- Le GLB et le module 3D sont chargés en parallèle. Le composant permet de préparer la scène via `preload()`, et le rendu est plafonné à 1,5× la densité de pixels. Sur le même Chrome avec densité 2×, le premier rendu est passé de 2,01 à 1,35 s.
- La mousse du cappuccino se développe à l’intérieur de la hauteur totale commandée par le débit. Elle monte progressivement et conserve l’épaisseur finale prévue.
- Le tri a confirmé que les sources Blender, les ressources Draco et les deux archives sont utilisés. Aucun de ces fichiers n’a été supprimé.

### Cadrage fixe et démo automatique

- La caméra reste dans la vue **Face**. Le sélecteur d’angles a été retiré.
- Au premier lancement de la démo, l’Espresso démarre automatiquement. Le texte identifie le chargement simulé. Le bouton **Relancer un café** donne ensuite accès au choix de boisson.
- Le verre garde la même transparence pendant le remplissage et l’anse est plus fine. La comparaison dans Chrome donne 256 triangles de moins par image pour les mêmes appels de rendu et programmes shader.
- Les reflets sont préparés à l’avance dans une ressource compressée de 82 Ko. Elle remplace le calcul au démarrage et le moteur sait encore recalculer les reflets si le fichier ne peut pas être chargé. Le premier rendu avec un nouveau Chrome logiciel est passé de 1 375 à 714 ms dans la comparaison locale.

### Entrée et sortie de la modale

- À l’entrée, la scène apparaît avec une légère montée et le fond s’assombrit. La caméra conserve son cadrage.
- Pendant la préparation, le tactile montre la barre et, si la progression est connue, le pourcentage. À la fin de la démo, la commande de rejeu reprend le style des cartes de boisson.
- À la sortie, la machine s’estompe et le fond commence son fondu 50 ms plus tard. La fermeture laisse apparaître le contenu du site hôte sur la même URL. La préférence de mouvement réduit retire ces transitions.
- À l’ouverture de la page, la lumière du studio monte pendant la préparation de la scène, puis la machine entre dans le cadre. Le rejeu utilise une ligne tactile avec un chevron et un séparateur fin.
- La caméra glisse légèrement jusqu’au cadrage de face. Une fois le café prêt, le clic sur la tasse rapproche brièvement la caméra avant le fondu. Le même contrôle est activable au clavier et la sortie est directe avec le mouvement réduit.
