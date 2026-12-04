# Litha Coffee Loading

Un indicateur de chargement JavaScript réutilisable. Une machine 3D prépare un café pendant que votre application travaille. La modale apparaît avec la machine dès que la scène est prête. Si WebGL ou le modèle échoue, elle affiche le statut et les commandes en HTML.

## Installation locale

Depuis le dossier du paquet, installez les dépendances et créez l’archive.

```sh
npm ci
npm pack
```

Dans l’application hôte, installez l’archive produite en adaptant son chemin si nécessaire.

```sh
npm install ./litha-coffee-loading-0.1.0.tgz
```

Le paquet est en préparation. Le nom et le numéro de version de l’archive correspondent au manifeste de ce dépôt.

## Utilisation

Importez le composant et ses styles dans le point d’entrée client. Votre application fournit la progression réelle et signale elle-même la réussite.

```js
import { createCoffeeLoader } from 'litha-coffee-loading';
import 'litha-coffee-loading/styles.css';

const loader = createCoffeeLoader({
  loadingMessage: 'Import du fichier…',
  completeMessage: 'Import terminé',
  accentColor: '#687547',
});

// Amorcer la scène côté client avant la première opération.
void loader.preload();

export async function importerAvecProgression(importerFichier) {
  void loader.start({ progress: 0 });

  try {
    const resultat = await importerFichier((traites, total) => {
      if (total > 0) loader.setProgress((traites / total) * 100);
    });
    loader.finish();
    return resultat;
  } catch (error) {
    loader.stop();
    throw error;
  }
}
```

Pour une durée inconnue, utilisez `loader.start()`. La barre indique que le travail continue. Si une progression fiable devient disponible, appelez `setProgress(percent)` pour passer en mode déterminé.

### Méthodes

| Méthode | Effet |
|---|---|
| `preload()` | Prépare la scène côté client sans afficher la modale. La promesse renvoie `true` si la 3D est prête. |
| `start(options?)` | Prépare la scène si nécessaire, puis ouvre la modale. Fournir `progress` pour commencer en mode déterminé. La promesse renvoie `true` quand le cycle démarre et `false` si le lancement est annulé ou si un cycle est déjà actif. |
| `setProgress(percent)` | Affiche une valeur finie, bornée entre 0 et 100. Atteindre 100 % représente la progression transmise par l’application. |
| `finish()` | Confirme la réussite, complète le verre et affiche le message de fin. Si l’opération se termine avant l’ouverture, la modale reste fermée. |
| `stop()` | Ferme aussitôt la modale et rend le focus à l’élément précédent lorsque celui-ci est toujours présent. |
| `destroy()` | Ferme la modale et libère ses ressources. Créez une nouvelle instance pour l’utiliser après un démontage. |

### Options

| Option | Par défaut | Effet |
|---|---|---|
| `loadingMessage` | `Préparation en cours.` | Message pendant l’attente. |
| `completeMessage` | `Café prêt` | Message de réussite après `finish()`. |
| `accentColor` | Ambre en 3D et sable sur l’affichage HTML | Couleur commune de la progression lorsque l’option est renseignée. |
| `autoClose` | `false` | Après la fin du cycle, un clic sur la tasse ferme la modale. Avec `true`, la sortie se lance automatiquement après le délai configuré. |
| `closeDelayMs` | 1 850 ms avec 3D animée, 400 ms avec l’affichage HTML ou le mouvement réduit | Durée d’affichage du résultat avant la sortie automatique quand `autoClose` vaut `true`. |
| `drink` | `espresso` | Recette initiale parmi `espresso`, `lungo`, `cappuccino`, `doppio` et `americano`. |
| `sound` | `true` | Affiche la commande de son. La lecture commence après une action de l’utilisateur. |
| `onReplay` | — | Fonction appelée par le bouton « Rejouer » après la fermeture du cycle terminé. Cette option sert à la démo et reste facultative. |

`start({ drink: 'lungo' })` sélectionne une recette pour un seul cycle. La démo démarre avec un espresso et utilise `start({ chooseDrink: true })` lorsqu’on clique sur « Relancer un café ». Dans ce mode, la promesse attend le choix et renvoie `false` si la modale est fermée avant celui-ci.

## Intégration dans une application

- **React, Vue ou Svelte.** Créez le loader au montage côté client et appelez `destroy()` au démontage. L’import du module est possible dans un environnement de rendu serveur. L’instanciation utilise le DOM.
- **Déploiement.** Laissez votre bundler traiter les imports et les URL des ressources. Le paquet fournit le modèle GLB, les fichiers Draco, les images et les sons nécessaires. Si votre application impose une politique CSP stricte, la 3D compressée utilise un worker local créé à partir d’une URL `blob:`. Le statut HTML reste disponible si la 3D échoue.
- **Accessibilité.** La modale se ferme à l’aide du bouton de fermeture ou d’Échap. La progression et la réussite sont disponibles en HTML. La préférence système de réduction des animations limite les mouvements.

## Démo

```sh
npm ci
npm start
```

La démo locale s’ouvre sur [127.0.0.1:4173](http://127.0.0.1:4173/). L’URL principale simule une progression mesurable, lancée automatiquement avec la préparation de l’espresso. Une fois le café prêt, cliquez sur la tasse ou activez-la au clavier pour fermer la modale. Sur un site qui intègre le composant, cette fermeture révèle le contenu déjà présent, sur la même URL. La démo autonome affiche une page vide après la fermeture. « Relancer un café » affiche les boissons sur l’écran tactile. Utilisez [le mode indéterminé](http://127.0.0.1:4173/?mode=indeterminate) pour tester une opération sans durée connue.

Consultez les [crédits des enregistrements](assets/sound/CREDITS.md). Les règles de licence des dépendances et des ressources restent propres à leurs fichiers.
