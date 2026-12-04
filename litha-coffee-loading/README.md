# Litha Coffee Loading

Un loader JavaScript qui prépare un café en 3D pendant le chargement d’un site ou d’une opération. La modale se superpose à la page existante. À la fin, elle s’efface pour révéler le site sur la même URL.

## Installation

Le paquet est disponible en archive locale. Installez le `.tgz` depuis votre application en adaptant son chemin si nécessaire.

```sh
npm install ./litha-coffee-loading-0.1.0.tgz
```

Pour recréer l’archive depuis le dépôt, exécutez `npm ci` puis `npm pack` dans le dossier `litha-coffee-loading/`. Le paquet reste privé et se distribue pour l’instant sous forme d’archive.

## Intégration

Importez le module et le CSS dans votre code client. L’ouverture peut se préparer pendant que le site charge. Appelez `finish()` lorsque l’opération réussit et `stop()` en cas d’erreur.

```js
import { createCoffeeLoader } from 'litha-coffee-loading';
import 'litha-coffee-loading/styles.css';

const loader = createCoffeeLoader({ completeMessage: 'Café prêt' });
void loader.preload(); // Facultatif. Prépare la 3D sans ouvrir la modale.

export async function chargerAvecCafe(chargerLeSite) {
  void loader.start();

  try {
    await chargerLeSite();
    loader.finish();
  } catch (error) {
    loader.stop();
    throw error;
  }
}
```

- **Durée inconnue** — `start()` affiche une barre animée.
- **Progression mesurable** — `start({ progress: 0 })`, puis `setProgress(percent)` avec les valeurs réelles de 0 à 100. Appelez `finish()` pour confirmer la réussite.
- **Sortie** — Une fois le café prêt, la tasse est cliquable et activable au clavier. Sans interaction, la sortie démarre après 3 secondes. Échap ferme la modale. Avec les animations réduites, la fermeture se fait sans transition.

## API

| Méthode | Rôle |
|---|---|
| `preload()` | Prépare la 3D et renvoie une promesse indiquant si elle est prête. |
| `start(options?)` | Ouvre la modale quand la scène est prête. Renvoie `false` si le lancement est annulé ou si un cycle est actif. |
| `setProgress(percent)` | Affiche une progression bornée de 0 à 100 et bascule en mode déterminé. |
| `finish()` | Confirme la réussite. Si le travail finit avant l’ouverture, la modale reste fermée. |
| `stop()` / `destroy()` | `stop()` ferme immédiatement. `destroy()` libère aussi les ressources au démontage. |

### Options de `createCoffeeLoader()`

| Option | Effet |
|---|---|
| `loadingMessage`, `completeMessage`, `accentColor` | Textes du statut et couleur de la progression. |
| `autoClose`, `closeDelayMs` | Fermeture temporisée activée par défaut, après 3 000 ms. `autoClose: false` attend l’action de l’utilisateur. |
| `drink` | Espresso par défaut. Choix possibles `espresso`, `lungo`, `cappuccino`, `doppio` et `americano`. |
| `sound` | Affiche la commande audio par défaut. Le son s’active sur demande. |
| `onReplay` | Affiche « Relancer un café » à la fin et appelle la fonction fournie. |

`start({ drink: 'lungo' })` change la recette pour un cycle. `start({ chooseDrink: true })` ouvre le menu et attend le choix.

## Déploiement et démo

Le paquet ESM fournit ses types, son CSS, le modèle et les médias. L’intégration a été testée avec Vite. Dans un framework avec rendu serveur, instanciez le composant côté client et appelez `destroy()` au démontage. Draco utilise un worker `blob:`. Si la 3D échoue, le statut HTML et la commande de fermeture restent disponibles.

Dans `litha-coffee-loading/`, lancez `npm ci` puis `npm start`. Essayez [la démo](http://127.0.0.1:4173/) ou [le mode indéterminé](http://127.0.0.1:4173/?mode=indeterminate). La démo autonome ne contient que le loader et laisse une page vide après sa fermeture. [Crédits audio](assets/sound/CREDITS.md)
