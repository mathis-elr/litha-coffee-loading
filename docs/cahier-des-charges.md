# Cahier des charges — Litha Coffee Loading

**Nuit de l’Info 2026 · Plan de réalisation v4**

## 1. Objectif et livrables

Créer un indicateur de chargement réutilisable en JavaScript. Dans une fenêtre modale, une machine aux couleurs de Litha Espresso fait couler du café dans un verre transparent. À la fin du chargement, le café est prêt et la fenêtre peut disparaître. Le paquet npm et la démo en ligne utilisent le même composant. Le projet se limite au défi Litha Coffee Loading.

| Livrable | Résultat attendu |
|---|---|
| Composant | Modale responsive, modèle 3D exporté pour le web, écoulement visible, remplissage progressif, contrôle JavaScript, mode indéterminé et progression réelle si l’application la connaît. |
| Source du modèle | Fichier Blender modifiable, cadrage de référence et export `.glb` pour le loader. Le `.blend` sert à retravailler le modèle dans le projet. |
| Paquet npm | Version publique, installable et testée dans un projet JavaScript indépendant. |
| Documentation | Installation, exemple complet, référence de l’API, paramètres de personnalisation, comportement en cas d’erreur et crédits. |
| Démo en ligne | Page publique présentant les deux modes avec une simulation identifiée comme telle. La démo utilise le même composant que le paquet. |

L’énoncé fixe le moment où le café doit être prêt. La fermeture automatique et l’affichage qui suit relèvent de l’intégration. Dans la démo, la modale se lance à l’ouverture et reste sur « Café prêt » jusqu’à la fermeture manuelle. L’URL principale lance le mode déterminé. Le paramètre `?mode=indeterminate` lance le mode indéterminé.

**État du projet** — Le cahier des charges et le dossier de travail existent. Les contrôles ci-dessous seront réalisés après l’implémentation. La publication sur npm et la démo en ligne sont des livrables à produire.

## 2. Parcours utilisateur

| Situation | Comportement |
|---|---|
| Début d’une opération | La modale s’ouvre immédiatement. Une version légère de la machine est visible pendant que la scène 3D se prépare. Le niveau du café est conservé au passage de la 2D à la 3D. |
| Avancement connu | L’application fournit les valeurs de 0 à 100 % à partir du travail réellement effectué. À 50 %, le niveau se place à mi-chemin entre le verre vide et le niveau de service. Le pourcentage en HTML est mis à jour dès réception. Le filet accompagne la montée du liquide et s’arrête à 100 %. Seul le signal de fin confirme que l’opération a réussi. |
| Durée inconnue | Le café monte pendant les premières secondes jusqu’à environ deux tiers du niveau de service. Le filet s’arrête à ce palier et « Préparation en cours… » reste affiché. Le signal de fin complète le verre. Le niveau sert d’animation et aucun pourcentage estimé n’est affiché. Si la progression réelle devient disponible, le composant bascule vers le mode déterminé. |
| Opération terminée | Le verre atteint son niveau final, le filet s’arrête et le statut passe à « Café prêt ». La modale se ferme automatiquement après 400 ms par défaut. L’intégrateur peut régler ce délai ou laisser l’utilisateur fermer la modale. |
| Attente interrompue | Le loader peut être fermé depuis JavaScript sans afficher un succès. La fermeture retire le loader. Le sort de l’opération et son éventuel message d’erreur appartiennent à l’application hôte. |
| Animations réduites ou 3D indisponible | La version légère reste utilisable. Si les animations sont réduites, le niveau se met à jour sans mouvement continu. Le statut et, s’il est connu, le pourcentage restent disponibles. |

Une opération très courte présente son résultat avec le rendu déjà disponible. Si l’import 3D se termine après la fermeture, il ne rouvre pas la modale. Le rendu s’arrête quand elle se ferme.

## 3. Direction artistique et maquette 3D

- **Référence retenue** — JURA GIGA W10 Diamond Silver (EA), réf. 15549, vendue dans la boutique Litha Espresso. Mathis a validé cette référence le 3 décembre 2026. La fiche JURA donne 32 × 49 × 49,6 cm (largeur × hauteur × profondeur) et un écran panoramique de 6,7 pouces.
- **Composition** — Un plan fixe presque frontal et légèrement surélevé. L’écran en façade, les deux bacs transparents et leurs grains, le bec, le filet et le verre restent visibles ensemble sur téléphone.
- **Modélisation dans Blender** — Construire la coque, les deux bacs à grains, la façade, la vitre de l’écran, la buse, le plateau et le verre à partir des photos et des dimensions JURA. Placer et nommer les éléments utiles à l’animation, en particulier la surface de l’écran et le point de sortie du café. Garder la géométrie du verre distincte du liquide et de la crema, qui seront pilotés dans Three.js.
- **Liquide** — Animer un volume sombre qui monte et une fine couche dorée de crema qui suit la surface. Ajouter un filet légèrement irrégulier entre le bec et la surface, puis un remous discret si le rendu le permet. Le niveau maximal représente une portion d’espresso dans le verre.
- **Lumière** — Éclairer la coque par le dessus et par le côté comme en studio. Ajuster le reflet du bord du verre et l’ombre sous le bac dans le cadrage final. Contrôler la scène sur téléphone, avec le filet et la surface du café lisibles en même temps. Le réalisme des proportions, des matières et du café passe avant la vapeur, le son ou les autres boissons.
- **Identité** — Conserver le noir et l’argent de la W10. Appliquer les couleurs Litha Espresso à la modale et à un affichage créé pour le loader. Sur l’écran de la machine, indiquer « Espresso en préparation » puis « Café prêt », avec le pourcentage lorsque l’application le connaît. Les photos du fabricant servent de référence de travail. Utiliser un logo fourni pour le défi si disponible et consigner les sources des éléments redistribués.

### Fabrication et critères du modèle 3D

1. **Préparer Blender portable.** Récupérer l’archive Windows x64 officielle, l’extraire dans un dossier de travail et vérifier qu’elle peut s’exécuter en arrière-plan. L’archive et l’exécutable restent hors du projet. Aucune installation système n’est nécessaire.
2. **Faire une maquette statique.** Régler les unités métriques. Utiliser les dimensions de 32 × 49 × 49,6 cm pour l’encombrement de la W10, puis les photos pour proportionner les pièces de façade. Reprendre l’angle de la photo produit et comparer la silhouette, la position des deux bacs, de l’écran et de la buse. Tester un recadrage de la maquette au format de la popup sur téléphone.
3. **Travailler les détails visibles.** Poser les petits chanfreins et les séparations de panneaux. Donner des reflets distincts à l’argent satiné, au noir de la coque et à la vitre de l’écran. Construire les bacs en plastique transparent avec des grains fixes. Soigner l’épaisseur du bord, le fond du verre et la grille du plateau.
4. **Exporter et comparer le résultat web.** Garder un fichier `.blend` modifiable et exporter un `.glb` léger avec des matériaux compatibles glTF. Charger le fichier dans Three.js, retrouver le cadrage retenu et ajuster les lumières, les reflets et les transparences dans le navigateur. Vérifier la lisibilité et la fluidité sur téléphone.
5. **Animer dans le navigateur.** Piloter le filet, le niveau du café, la crema et l’écran avec l’état existant du loader. Garder le texte du statut et le pourcentage accessibles en HTML. La scène 3D présente ces informations à l’écran de la machine en complément.

La maquette fixe est validée lorsque sa silhouette et la position des pièces correspondent à la photo, et que l’écran, les grains, la buse et le verre restent visibles dans la popup. Le rendu final est vérifié dans le navigateur. Les reflets et les transparences sont évalués sur le `.glb` importé, avec son éclairage web.

## 4. Architecture et outils

| Élément | Choix de départ |
|---|---|
| Modale et interface | HTML, CSS et JavaScript en modules ES. Utiliser `<dialog>` pour la modale et `<progress>` pour l’indication accessible. Gérer le focus à l’ouverture et le rendre au bon élément à la fermeture. |
| Rendu de démarrage et de secours | Machine et verre stylisés en CSS, pilotés par le même état que la scène 3D. Les deux modes de chargement restent utilisables. |
| Fabrication du modèle | Blender portable x64, maquette, matières et rendu fixe de comparaison. Le fichier `.blend` reste la source modifiable et le fichier `.glb` sert au navigateur. |
| Rendu réaliste dans la popup | Three.js charge le `.glb` avec `GLTFLoader` et gère la caméra, l’éclairage, les transparences, l’écran et le café. Le rendu 3D est chargé à la demande à l’ouverture. |
| API publique proposée | `createCoffeeLoader(options)` renvoie `start()`, `setProgress(percent)`, `finish()`, `stop()` et `destroy()`. `finish()` signale un succès et `stop()` retire le loader immédiatement. Les options de lancement sélectionnent le mode de progression. La configuration du composant permet de modifier les messages, la couleur d’accent et les règles de fermeture. |
| Structure | `src/` pour l’état, la modale et le rendu 3D, `demo/` pour la page publique et un `README.md` pour l’intégration. Vite pour le développement et le build de démo. npm pour le paquet. |
| Distribution | Publier des points d’entrée JavaScript et CSS documentés, ainsi que l’export `.glb` et ses ressources nécessaires. Déclarer Three.js comme dépendance npm et le charger à la demande. Installer l’archive distribuée dans un projet JavaScript vierge et vérifier que le `.glb` se charge. La démo statique utilise le même composant. |
| Performance | Afficher la modale indépendamment du rendu 3D. Limiter le ratio de pixels du canevas à 1,5 au départ. Mesurer le poids du JS initial et celui de la 3D séparément. Arrêter la boucle de rendu à la fermeture et libérer les ressources au démontage. |
| Outils nécessaires | Node.js et npm pour le projet web. La version portable de Blender est utilisée pendant la fabrication du modèle. La démo et le paquet destinés aux développeurs utilisent le `.glb` dans le navigateur. |

### Contrat de l’API proposée

| Appel | Effet attendu |
|---|---|
| `start()` ou `start({ progress: 0 })` | Ouvre la modale en mode indéterminé ou déterminé, respectivement. Quand elle est déjà ouverte, un deuxième appel ne crée pas une autre modale. |
| `setProgress(percent)` | Affiche la progression numérique reçue, bornée de 0 à 100. Une valeur non numérique ou non finie est refusée. Le passage à 100 arrête le filet et laisse l’application confirmer la fin. |
| `finish()` | Signale une réussite. Arrête le filet, met le café à son niveau final, affiche le message de fin et applique la règle de fermeture. |
| `stop()` | Ferme aussitôt la modale sans passer par l’état « Café prêt ». Le développeur l’appelle notamment si l’opération échoue. |
| `destroy()` | Retire le composant et ses écouteurs, puis libère ses ressources 3D. |

Exemple d’intégration prévu dans le README. Le nom du paquet sera fixé avant la publication.

```js
const loader = createCoffeeLoader({
  loadingMessage: 'Import du fichier…',
  completeMessage: 'Café prêt',
  accentColor: '#687547',
  autoClose: true,
  closeDelayMs: 400,
});

loader.start({ progress: 0 });

try {
  await importerFichier((traites, total) => {
    if (total > 0) loader.setProgress((traites / total) * 100);
  });
  loader.finish();
} catch (error) {
  loader.stop();
  throw error;
}
```

Si l’application ignore la quantité de travail totale, elle appelle `start()` puis `finish()` ou `stop()` selon le résultat. Les minuteries de simulation appartiennent uniquement à la démo.

## 5. Ordre de réalisation

Durées indicatives pour une personne. Compter environ 8 h 15 de réalisation, en ajustant l’estimation après le premier rendu Blender. Garder une marge pour le dépôt. La Nuit de l’Info annonce une fin à 08 h 01 le vendredi 4 décembre. Vérifier à part les modalités de dépôt du défi dans l’espace équipe.

| Ordre | Travail | Étape validée quand… | Temps indicatif |
|---|---|---|---|
| 1 | Cadrer la référence visuelle, créer le projet dans NDI, vérifier l’accès npm et choisir la cible d’hébergement. | Le projet démarre localement et les comptes nécessaires au rendu sont identifiés. | 30 min |
| 2 | Créer la modale, l’API, le rendu CSS et les deux scénarios de démo. Ajouter l’état de réussite et la fermeture dès cette étape. | On peut lancer, terminer et relancer les deux modes sans la 3D. | 1 h 15 |
| 3 | Préparer Blender portable, faire une maquette statique, comparer le cadrage aux photos, puis affiner les matières et exporter le modèle. | Un rendu fixe montre la silhouette, l’écran, les grains et le verre. Le fichier `.blend` et le `.glb` sont prêts. | 2 h 45 |
| 4 | Charger le `.glb` dans Three.js, ajuster le rendu web et animer le café et l’écran. Vérifier le mode de secours, les animations réduites et les ouvertures répétées. | Le café suit la progression, une 3D lente ou indisponible laisse la modale utilisable et l’animation s’arrête à la fermeture. | 1 h 30 |
| 5 | Préparer la documentation et le paquet. Examiner `npm pack --dry-run`, construire le fichier avec `npm pack` et l’installer dans un projet vierge. | Le code, les styles et les éventuels fichiers visuels fonctionnent depuis le paquet installé. | 1 h 15 |
| 6 | Mettre la démo en ligne, publier la version npm, refaire une installation depuis le registre et transmettre les liens via le dépôt officiel. | La démo fonctionne hors session, le paquet s’installe depuis npm et les liens sont déposés. | 1 h |

Si le temps se resserre, finaliser le plan fixe avec une silhouette fidèle, un écran lisible, un verre et le filet animé. Préserver le créneau de publication et différer les détails hors champ et les effets secondaires.

## 6. Recette avant rendu

Chaque ligne correspond à une exigence obligatoire. Le rendu est prêt quand les neuf contrôles passent.

| Exigence | Contrôle d’acceptation |
|---|---|
| 1. Modale et identité Litha | Comparer le premier rendu fixe à la photo sous un angle similaire, puis ouvrir le rendu Three.js sur téléphone. Les deux bacs, l’écran, la buse et le verre sont visibles ensemble. L’identité Litha est présente dans la modale et sur l’écran. |
| 2. Écoulement et remplissage | Observer le filet entre le bec et le liquide, le niveau qui monte et le café prêt à la fin. Vérifier que le filet s’arrête et que la modale peut se fermer après avoir montré le verre au niveau final. |
| 3. Commandes JavaScript | Ouvrir avec `start()`, terminer avec `finish()`, interrompre avec `stop()`, puis relancer. Fermer avant que la 3D soit chargée et vérifier qu’elle ne rouvre pas la modale. |
| 4. Deux modes de progression | Vérifier les valeurs 0, 25, 50, 75 et 100 transmises par la démo. En durée inconnue, attendre au moins 20 secondes puis envoyer le signal de fin. Vérifier le niveau final et l’absence de pourcentage fictif. |
| 5. Composant autonome | Installer le paquet local dans un projet JavaScript vierge. Charger le code, le CSS et le modèle `.glb`, déclencher un cycle complet et modifier couleur, messages et fermeture sans framework. |
| 6. Paquet publié | Vérifier le contenu de l’archive avec `npm pack --dry-run`, tester l’archive locale puis refaire une installation de la version publiée directement depuis npm. |
| 7. Documentation | Suivre le README comme un intégrateur. Reproduire l’installation, les deux modes, l’arrêt sur erreur et un exemple de personnalisation à partir du texte seul. |
| 8. Démo publique | Ouvrir l’URL en navigation privée sur ordinateur et téléphone. Les deux scénarios de démo fonctionnent et la page permet d’accéder au paquet npm. |
| 9. Responsive et accessibilité | Tester à 320 pixels de large et à 200 % de zoom. Au clavier, le focus entre dans la modale, le bouton de fermeture est accessible, Échap ferme la modale et le focus revient à l’élément d’origine. Vérifier que le statut est annoncé et activer `prefers-reduced-motion` pour contrôler la suppression des animations continues. |

Vérifications techniques à faire avant la publication. Retarder l’import de Three.js puis simuler son échec, vérifier que le rendu léger continue de fonctionner. Ouvrir et fermer plusieurs fois pour vérifier qu’il reste un seul canevas par instance et aucune boucle de rendu active après fermeture. Relever le poids transféré et contrôler la lisibilité et la fluidité sur téléphone.

### Priorité des options

La personnalisation des couleurs et des messages fait partie du composant prévu. La crema est incluse dans la scène de base. La vapeur, les autres boissons, les messages humoristiques, le son et les intégrations dédiées aux frameworks passent après validation du socle et du paquet. Si un test automatisé est ajouté, cibler les transitions `start → finish → start` et `start → stop` avec une initialisation 3D encore en cours.

## 7. Ce qu’il faut de l’équipe

- **Pour coder** — Mathis n’a rien à installer. Blender sera utilisé depuis son archive portable. Les références officielles JURA et Litha sont disponibles. Un visuel officiel plus précis, une palette ou un logo fournis par les organisateurs peuvent affiner le rendu.
- **Pour publier sur npm** — Identifier dès le début le membre de l’équipe qui publiera, le nom du paquet et le compte ou l’organisation propriétaire. Vérifier que le compte peut publier et est prêt pour l’authentification à deux facteurs lors d’une publication interactive.
- **Pour la démo et le dépôt** — Identifier où héberger la page et qui a accès à l’espace de rendu de l’équipe. Le code et la recette locale peuvent avancer pendant ce cadrage.

## Sources

- [Énoncé officiel du défi Litha Coffee Loading](https://nuitdelinfo.com/defis/01a22be3-cb75-733d-846a-5edcdaae6cfa)
- [GIGA W10 dans la boutique Litha](https://www.litha-espresso.fr/boutique/machines-a-grains/114-machine-a-grains-giga-w10-diamond-silver-ea.html) · [Fiche technique JURA](https://fr.jura.com/fr/produits-professional/machine-automatique-a-cafe/giga-w10-diamond-silver-ea-15549) · [Photo de référence](https://www.litha-espresso.fr/boutique/255-home_default/machine-a-grains-giga-w10-diamond-silver-ea.jpg)
- [Calendrier de la Nuit de l’Info 2026](https://www.nuitdelinfo.com/)
- [Blender portable sous Windows](https://docs.blender.org/manual/en/dev/getting_started/installing/windows.html) · [Import glTF dans Three.js](https://threejs.org/docs/pages/GLTFLoader.html)
- [Rendu Three.js à la demande](https://threejs.org/manual/pages/rendering-on-demand.html) · [Build Vite](https://vite.dev/guide/build.html) · [Authentification pour publier sur npm](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification/)
