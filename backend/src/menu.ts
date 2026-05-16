export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "Entrées" | "Plats" | "Desserts" | "Vins";
  image: string;
  sub?: string;
  tags?: string[];
  pairing?: string;
  sizes?: { label: string; priceDelta: number }[];
};

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

// Names tuned to what an English-speaking guest can say cleanly — STT and
// the agent's matching work better when "I'd like the onion soup" parses
// straight to "onion-soup". Margaux still drops French flair in subtitles.
export const MENU: MenuItem[] = [
  // ─── Entrées ───
  {
    id: "onion-soup",
    name: "French Onion Soup",
    sub: "gratinée · gruyère · grilled baguette",
    description:
      "Slow-caramelised yellow onions in beef bouillon, finished with cognac and gratinéed under a cap of nutty Gruyère.",
    price: 14,
    category: "Entrées",
    image: img("photo-1547592180-85f173990554"),
    tags: ["vegetarian-opt"],
    pairing: "2022 Sancerre, Domaine Vacheron",
  },
  {
    id: "escargots",
    name: "Escargots",
    sub: "six · garlic butter · burgundy snails",
    description:
      "Six Burgundy snails baked in their shells with garlic-parsley butter, white wine and a whisper of pernod.",
    price: 18,
    category: "Entrées",
    image: img("photo-1551183053-bf91a1d81141"),
    tags: ["chef-pick"],
    pairing: "2021 Chablis, William Fèvre",
  },
  {
    id: "tuna-nicoise",
    name: "Tuna Niçoise",
    sub: "seared tuna · green beans · niçoise olives",
    description:
      "Rare-seared yellowfin tuna, blanched green beans, Niçoise olives, soft-boiled egg, anchovy vinaigrette.",
    price: 19,
    category: "Entrées",
    image: img("photo-1546069901-ba9599a7e63c"),
    tags: ["gluten-free"],
    pairing: "2022 Bandol Rosé, Domaine Tempier",
  },

  // ─── Plats ───
  {
    id: "steak-frites",
    name: "Steak Frites",
    sub: "hanger steak · bordelaise · matchstick fries",
    description:
      "Hanger steak grilled over oak, finished in red-wine marrow jus. Twice-cooked allumette frites. Maldon, watercress.",
    price: 34,
    category: "Plats",
    image: img("photo-1558030006-450675393462"),
    tags: ["chef-pick"],
    pairing: "Pinot Noir, Faiveley",
  },
  {
    id: "coq-au-vin",
    name: "Coq au Vin",
    sub: "braised chicken · burgundy · lardons",
    description:
      "Chicken leg slow-braised in Pinot Noir with smoked lardons, pearl onions, and chestnut mushrooms. Buttered pappardelle.",
    price: 29,
    category: "Plats",
    image: img("photo-1598103442097-8b74394b95c6"),
    tags: [],
    pairing: "Pinot Noir, Faiveley",
  },
  {
    id: "mussels",
    name: "Mussels Marinière",
    sub: "steamed · white wine · shallot",
    description:
      "Two pounds of Bouchot mussels steamed open in Muscadet, shallot, garlic and crème fraîche. Frites on the side.",
    price: 26,
    category: "Plats",
    image: img("photo-1565557623262-b51c2513a641"),
    tags: ["gluten-free"],
    pairing: "Sancerre, Domaine Vacheron",
  },
  {
    id: "beef-bourguignon",
    name: "Beef Bourguignon",
    sub: "braised chuck · red wine · three hours",
    description:
      "Beef chuck braised three hours in red Burgundy, juniper and bacon. Mashed Ratte potatoes, tarragon gremolata.",
    price: 32,
    category: "Plats",
    image: img("photo-1544025162-d76694265947"),
    tags: [],
    pairing: "Pinot Noir, Faiveley",
  },

  // ─── Desserts ───
  {
    id: "creme-brulee",
    name: "Crème Brûlée",
    sub: "tahitian vanilla · burnt sugar",
    description:
      "Tahitian vanilla custard under a shattered amber crust of cane sugar. Crisped with a torch, à la minute.",
    price: 12,
    category: "Desserts",
    image: img("photo-1470124182917-cc6e71b22ecc"),
    tags: ["vegetarian"],
    pairing: "Sauternes, Château Suduiraut",
  },
  {
    id: "tarte-tatin",
    name: "Tarte Tatin",
    sub: "caramelised apple · crème fraîche",
    description:
      "Caramelised Calville apples on rough puff, inverted hot from the pan. A spoon of crème fraîche.",
    price: 13,
    category: "Desserts",
    image: img("photo-1568571780765-9276ac8b75a2"),
    tags: ["vegetarian"],
    pairing: "Calvados, Domaine Dupont",
  },

  // ─── Vins ───
  {
    id: "sancerre",
    name: "Sancerre",
    sub: "sauvignon blanc · loire valley",
    description:
      "Flint and white grapefruit. Domaine Vacheron — biodynamic, hand-harvested. Glass or carafe.",
    price: 14,
    category: "Vins",
    image: img("photo-1510812431401-41d2bd2722f3"),
    tags: ["wine"],
    pairing: "Pairs with: salad, mussels, escargots",
    sizes: [
      { label: "Glass", priceDelta: 0 },
      { label: "Carafe", priceDelta: 26 },
    ],
  },
  {
    id: "pinot-noir",
    name: "Pinot Noir",
    sub: "burgundy red · faiveley",
    description:
      "Cherry, rose, and forest floor. Faiveley's village-level Burgundy — quietly serious. Glass or carafe.",
    price: 15,
    category: "Vins",
    image: img("photo-1566995541428-c8a2935f0f9c"),
    tags: ["wine"],
    pairing: "Pairs with: coq au vin, beef bourguignon, steak frites",
    sizes: [
      { label: "Glass", priceDelta: 0 },
      { label: "Carafe", priceDelta: 28 },
    ],
  },
];

export function findMenuItem(query: string): MenuItem | undefined {
  const q = query.toLowerCase().trim();
  return (
    MENU.find((m) => m.id === q) ||
    MENU.find((m) => m.name.toLowerCase() === q) ||
    MENU.find((m) => m.name.toLowerCase().includes(q)) ||
    MENU.find((m) => q.includes(m.name.toLowerCase()))
  );
}
