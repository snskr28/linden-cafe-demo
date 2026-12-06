// Sample content for a demo cafe. Swap names, prices, hours and photos for the client's own.

export const THEMES = [
  { id: "oat", name: "Espresso & Oat", dots: ["#F1E9DC", "#3A2418"] },
  { id: "forest", name: "Forest & Cream", dots: ["#EEEADF", "#22372A"] },
  { id: "night", name: "Roastery Night", dots: ["#15100D", "#C9A06B"] },
];

// Background colour behind each signature dish, per palette
export const DISH_COLORS = {
  oat: ["#3A2418", "#8A5A36", "#4B5638", "#6B3A25", "#2B1B12"],
  forest: ["#22372A", "#4C6547", "#86663A", "#2F4637", "#5A4231"],
  night: ["#241913", "#2F3A2A", "#43291C", "#1D2620", "#352519"],
};

export const SIGNATURES = [
  { name: "Linden latte", note: "Espresso, oat milk & linden-blossom honey", price: "4.90", img: "/img/latte.jpg", alt: "A latte with a leaf poured in the foam, from above" },
  { name: "Butter croissant", note: "Laminated over three days, out at eight", price: "3.40", img: "/img/croissant.jpg", alt: "A golden croissant on a pale plate" },
  { name: "Baked eggs", note: "Tomato, peppers, herbs & toasted sourdough", price: "12.50", img: "/img/eggs.jpg", alt: "Baked eggs in a pan with toast, from above" },
  { name: "Ricotta pancakes", note: "Whipped ricotta, berries & maple", price: "11.00", img: "/img/pancakes.jpg", alt: "Pancakes with cream and berries on a stone plate" },
  { name: "Filter of the week", note: "Poured by hand, one cup at a time", price: "4.50", img: "/img/americano.jpg", alt: "A cup of black coffee on a dark wooden table" },
];

export const MENU = {
  Coffee: [
    { name: "Espresso", price: "3.20", desc: "This week's house roast, short and sweet", img: "/img/espresso.jpg" },
    { name: "Flat white", price: "4.20", desc: "Double ristretto, thin glossy milk", img: "/img/latte2.jpg" },
    { name: "Cortado", price: "3.80", desc: "Equal parts espresso and steamed milk", img: "/img/tray.jpg" },
    { name: "Linden latte", price: "4.90", desc: "Oat milk & linden-blossom honey", img: "/img/latte.jpg" },
    { name: "Filter of the week", price: "4.50", desc: "Ask which farm we're brewing", img: "/img/americano.jpg" },
    { name: "Iced long black", price: "4.00", desc: "Two shots over ice and cold water", img: "/img/espresso.jpg" },
  ],
  Tea: [
    { name: "Linden blossom", price: "3.80", desc: "Dried linden flowers, honey on the side", img: "/img/tray.jpg" },
    { name: "Darjeeling first flush", price: "4.20", desc: "Light, floral, brewed in a glass pot", img: "/img/latte2.jpg" },
    { name: "Hojicha latte", price: "4.60", desc: "Roasted green tea with steamed milk", img: "/img/latte.jpg" },
    { name: "Fresh mint & honey", price: "3.60", desc: "A handful of mint, made to order", img: "/img/tray.jpg" },
  ],
  Bakes: [
    { name: "Butter croissant", price: "3.40", desc: "Out of the oven at eight", img: "/img/croissants.jpg" },
    { name: "Cinnamon bun", price: "3.90", desc: "Brown butter, cardamom glaze", img: "/img/rolls.jpg" },
    { name: "Country sourdough", price: "7.50", desc: "To take home, order by noon", img: "/img/loaf.jpg" },
    { name: "Rye & honey cake", price: "4.20", desc: "Dense, dark and not too sweet", img: "/img/sourdough.jpg" },
    { name: "Plain croissant, warm", price: "3.40", desc: "With cultured butter & jam", img: "/img/croissant.jpg" },
  ],
  Brunch: [
    { name: "Baked eggs", price: "12.50", desc: "Tomato, peppers, herbs, sourdough", img: "/img/eggs.jpg" },
    { name: "Ricotta pancakes", price: "11.00", desc: "Berries, whipped ricotta, maple", img: "/img/pancakes.jpg" },
    { name: "Pecan waffles", price: "10.50", desc: "Brown butter, pecans, crème fraîche", img: "/img/waffles.jpg" },
    { name: "Toast & cultured butter", price: "6.50", desc: "Two thick slices, honey or jam", img: "/img/loaf.jpg" },
  ],
};

export const HOURS = {
  // 0 = Sunday: [open, close, kitchenClose] in minutes
  0: [480, 960, 870],
  1: [420, 1020, 900],
  2: [420, 1020, 900],
  3: [420, 1020, 900],
  4: [420, 1020, 900],
  5: [420, 1020, 900],
  6: [480, 960, 870],
};

export const GALLERY = [
  { src: "/img/window.jpg", alt: "Window tables in warm lamplight" },
  { src: "/img/croissants.jpg", alt: "Croissants on a baking tray" },
  { src: "/img/barista.jpg", alt: "A barista pouring milk at the bar" },
  { src: "/img/hands.jpg", alt: "Hands holding a fresh loaf" },
  { src: "/img/wood.jpg", alt: "A long wooden cafe room at dusk" },
  { src: "/img/rolls.jpg", alt: "A tray of glazed cinnamon buns" },
  { src: "/img/roaster.jpg", alt: "Coffee beans tumbling in a roaster" },
  { src: "/img/latte2.jpg", alt: "A latte on a red saucer" },
];

export const EMAIL = "hello@linden.example";
