export type GameMode = 'easy' | 'challenge';
export type CapybaraStyle = '2d' | '3d';

export type GameId =
  | 'home'
  | 'feeding'
  | 'dressup'
  | 'memory'
  | 'music'
  | 'story'
  | 'onsen';

export type HeadwearId = 'straw' | 'crown' | 'beret' | 'flower' | 'party' | 'ribbon';
export type EyewearId =
  | 'sunglasses'
  | 'roundGlasses'
  | 'heartGlasses'
  | 'starMask'
  | 'catEye'
  | 'goggles';
export type NeckwearId = 'bow' | 'scarf' | 'flowerLei' | 'bell' | 'bib' | 'tie';
export type BodywearId = 'floatie' | 'cape' | 'overalls' | 'wings' | 'pajamas' | 'tutu';

export interface CapybaraOutfit {
  headwear: HeadwearId | null;
  eyewear: EyewearId | null;
  neck: NeckwearId | null;
  body: BodywearId | null;
}

export type FoodId =
  | 'watermelon'
  | 'grass'
  | 'orange'
  | 'carrot'
  | 'strawberry'
  | 'apple'
  | 'banana'
  | 'corn'
  | 'lettuce'
  | 'pumpkin'
  | 'blueberry'
  | 'tomato';

export type AnimalId =
  | 'bird'
  | 'turtle'
  | 'rabbit'
  | 'monkey'
  | 'duck'
  | 'frog'
  | 'cat'
  | 'capybara';

export type NatureSymbolId = 'sun' | 'moon' | 'star' | 'sakura' | 'shell' | 'mushroom';

export type StackItemId = 'bird' | 'monkey' | 'turtle' | 'rabbit' | 'orange';

export interface HighScores {
  feeding: number;
  dressup: number;
  memory: number;
  music: number;
  onsen: number;
}
