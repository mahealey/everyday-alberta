/** Grocery Price Tracker: fixed item list so community reports are comparable. */

export type Item = { id: string; name: string; unit: string; min: number; max: number; category: string };

export const items: Item[] = [
  { id: "milk-4l", name: "Milk, 2%", unit: "4 L", min: 3, max: 15, category: "Dairy and eggs" },
  { id: "eggs-12", name: "Eggs, large", unit: "dozen", min: 2, max: 12, category: "Dairy and eggs" },
  { id: "butter-454", name: "Butter, salted", unit: "454 g", min: 3, max: 15, category: "Dairy and eggs" },
  { id: "cheddar-400", name: "Cheddar cheese", unit: "400 g", min: 3, max: 15, category: "Dairy and eggs" },
  { id: "yogurt-650", name: "Plain yogurt", unit: "650 g", min: 2, max: 10, category: "Dairy and eggs" },
  { id: "bread-675", name: "Sliced bread, whole wheat", unit: "675 g loaf", min: 1.5, max: 8, category: "Bakery and pantry" },
  { id: "flour-2-5", name: "All-purpose flour", unit: "2.5 kg", min: 3, max: 15, category: "Bakery and pantry" },
  { id: "rice-2", name: "Long grain rice", unit: "2 kg", min: 3, max: 15, category: "Bakery and pantry" },
  { id: "pasta-900", name: "Spaghetti", unit: "900 g", min: 1, max: 8, category: "Bakery and pantry" },
  { id: "oats-1", name: "Rolled oats", unit: "1 kg", min: 2, max: 10, category: "Bakery and pantry" },
  { id: "canola-1-89", name: "Canola oil", unit: "1.89 L", min: 4, max: 18, category: "Bakery and pantry" },
  { id: "honey-500", name: "Liquid honey", unit: "500 g", min: 4, max: 20, category: "Bakery and pantry" },
  { id: "beef-ground-1", name: "Lean ground beef", unit: "1 kg", min: 6, max: 30, category: "Meat" },
  { id: "chicken-breast-1", name: "Boneless chicken breast", unit: "1 kg", min: 8, max: 35, category: "Meat" },
  { id: "pork-chops-1", name: "Pork loin chops", unit: "1 kg", min: 5, max: 25, category: "Meat" },
  { id: "potatoes-4-5", name: "Potatoes, russet", unit: "4.54 kg (10 lb) bag", min: 3, max: 15, category: "Produce" },
  { id: "carrots-907", name: "Carrots", unit: "907 g (2 lb) bag", min: 1, max: 6, category: "Produce" },
  { id: "onions-1-36", name: "Yellow onions", unit: "1.36 kg (3 lb) bag", min: 1.5, max: 8, category: "Produce" },
  { id: "apples-1", name: "Apples, Gala", unit: "1 kg", min: 2, max: 10, category: "Produce" },
  { id: "bananas-1", name: "Bananas", unit: "1 kg", min: 0.8, max: 5, category: "Produce" },
  { id: "lettuce", name: "Romaine lettuce", unit: "each", min: 1, max: 7, category: "Produce" },
  { id: "tomatoes-1", name: "Tomatoes on the vine", unit: "1 kg", min: 2, max: 15, category: "Produce" },
  { id: "coffee-925", name: "Ground coffee", unit: "925 g", min: 8, max: 30, category: "Drinks" },
  { id: "oj-1-75", name: "Orange juice", unit: "1.75 L", min: 2, max: 10, category: "Drinks" },
];

export const stores = [
  "Real Canadian Superstore",
  "Safeway",
  "Sobeys",
  "Save-On-Foods",
  "Walmart",
  "Co-op",
  "No Frills",
  "Costco",
  "FreshCo",
  "T&T Supermarket",
  "Independent or local store",
] as const;

export const getItem = (id: string) => items.find((i) => i.id === id);

export type StorePrice = { store: string; price: number; reports: number; lastReported: string; madeInAlberta: boolean };
export type ItemPrices = { itemId: string; stores: StorePrice[] };
