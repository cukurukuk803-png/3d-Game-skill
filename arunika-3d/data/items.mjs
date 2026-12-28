export const items = {
  blade: { slot: 'hand', weight: 2, power: 8, category: 'weapon' },
  ward: { slot: 'body', weight: 4, defense: 5, category: 'armor' },
  charm: { slot: 'neck', weight: 1, power: 4, category: 'accessory' },
  tonic: { weight: 1, heal: 35, category: 'consumable' },
  ember: { weight: 0, category: 'quest' },
}
export const initialBag = {
  capacity: 18,
  stock: { blade: 1, tonic: 2 },
  slots: { hand: 'blade' },
}
export const potion = 'tonic'
