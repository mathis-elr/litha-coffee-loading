export type CoffeeDrink = 'espresso' | 'lungo' | 'cappuccino' | 'doppio' | 'americano';

export interface CoffeeLoaderOptions {
  loadingMessage?: string;
  completeMessage?: string;
  accentColor?: string;
  autoClose?: boolean;
  closeDelayMs?: number;
  drink?: CoffeeDrink;
  sound?: boolean;
  onReplay?: () => void;
}

export interface CoffeeLoaderStartOptions {
  progress?: number;
  chooseDrink?: boolean;
  drink?: CoffeeDrink;
}

export interface CoffeeLoader {
  preload(): Promise<boolean>;
  start(options?: CoffeeLoaderStartOptions): Promise<boolean>;
  setProgress(percent: number): void;
  finish(): void;
  stop(): void;
  destroy(): void;
}

export function createCoffeeLoader(options?: CoffeeLoaderOptions): CoffeeLoader;
