# Litha Coffee Loading

Une machine à café 3D prépare votre boisson pendant le chargement du site. Quand le café est prêt, la modale s’efface et révèle la page sur la même URL.

**[Essayer la démo](https://mathis-elr.github.io/litha-coffee-loading/)** · **[Voir la vidéo guidée (MP4)](docs/demo.mp4)** · [Paquet npm](https://www.npmjs.com/package/litha-coffee-loading-3d)

[![Aperçu de la vidéo montrant le remplissage de la tasse](docs/demo-poster.webp)](docs/demo.mp4)

## Dans la démo

1. **Activez le son.** La machine démarre en silence. Cliquez sur l’icône du haut-parleur pour entendre la préparation pendant que le café coule et que la barre avance.
2. **Essayez une autre boisson.** Quand « Café prêt » s’affiche, cliquez sur **Relancer un café** pour ouvrir le menu, puis choisissez **Espresso**, **Cappuccino** ou **Café long**.
3. **Retrouvez la page.** Cliquez sur la tasse, ou sélectionnez **Continuer vers le site** avec **Tab** et appuyez sur **Entrée**. Sans action, la fermeture démarre automatiquement **3 secondes** après « Café prêt ».

La démo autonome affiche une page vide derrière la modale. Sur votre site, sa fermeture révèle le contenu de la page en cours. **Échap** ferme la modale à tout moment. La sortie est immédiate si la préférence de réduction des animations est activée. [Essayer le mode sans pourcentage](https://mathis-elr.github.io/litha-coffee-loading/?mode=indeterminate)

## Installer et intégrer

```sh
npm install litha-coffee-loading-3d
```

Importez le module et le CSS côté client. Laissez le chargement du site et la préparation de la scène avancer en parallèle. Appelez `finish()` quand l’opération réussit et `stop()` en cas d’erreur.

```js
import { createCoffeeLoader } from 'litha-coffee-loading-3d';
import 'litha-coffee-loading-3d/styles.css';

const loader = createCoffeeLoader();
void loader.preload(); // Prépare la 3D sans ouvrir la modale. Facultatif.

export async function chargerAvecCafe(chargerLeSite) {
  void loader.start();

  try {
    const resultat = await chargerLeSite();
    loader.finish();
    return resultat;
  } catch (error) {
    loader.stop();
    throw error;
  }
}
```

- **Durée inconnue** — `start()` affiche un indicateur sans pourcentage.
- **Progression mesurable** — démarrez avec `start({ progress: 0 })`, mettez à jour avec `setProgress(percent)`, puis appelez `finish()` pour signaler la fin.

## API

| Méthode | Rôle |
|---|---|
| `preload()` | Prépare la 3D et renvoie une promesse indiquant si elle est prête. |
| `start(options?)` | Ouvre la modale lorsque la scène est prête. Avec `chooseDrink: true`, la promesse attend le choix. Renvoie `false` si le lancement est annulé, si un cycle est actif ou si l’instance a été détruite. |
| `setProgress(percent)` | Pendant le chargement, affiche la progression bornée de 0 à 100 et bascule en mode déterminé. |
| `finish()` | Confirme la réussite. Si le travail finit avant l’ouverture, la modale reste fermée. |
| `stop()` / `destroy()` | `stop()` ferme immédiatement. `destroy()` libère aussi les ressources au démontage. |

### Options de `createCoffeeLoader()`

| Option | Effet |
|---|---|
| `loadingMessage`, `completeMessage`, `accentColor` | Textes du statut et couleur de la progression. |
| `autoClose`, `closeDelayMs` | Fermeture temporisée activée par défaut avec `autoClose: true` et `closeDelayMs: 3000`. Pour attendre une action, utilisez `autoClose: false`. |
| `drink` | Recette initiale. Valeurs disponibles `espresso` (par défaut), `lungo`, `cappuccino`, `doppio` et `americano`. |
| `sound` | `true` par défaut, ce qui affiche le bouton audio lorsque la 3D est disponible. L’utilisateur active le son via ce bouton. |
| `onReplay` | Active le bouton facultatif **Relancer un café**. Un clic ferme le cycle terminé et appelle la fonction fournie. |

Pour retrouver le menu de la démo, faites appeler `start({ chooseDrink: true })` par `onReplay`, puis pilotez le nouveau chargement. Pour imposer une recette sur un cycle, utilisez par exemple `start({ drink: 'lungo' })`.

## Exécuter en local

```sh
npm ci
npm start
```

Ouvrez la démo locale dans le navigateur. Pour créer une archive du paquet, exécutez `npm pack` à la racine du dépôt. [Démo locale](http://127.0.0.1:4173/)

## Compatibilité

Le paquet ESM fournit ses types, son CSS, le modèle et les médias. L’intégration a été testée avec Vite. Dans un framework avec rendu serveur, instanciez le composant côté client et appelez `destroy()` au démontage. Draco utilise un worker `blob:`. Si la 3D échoue, le statut HTML et la commande de fermeture restent disponibles. [Crédits audio](src/assets/sound/CREDITS.md)
