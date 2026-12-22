// Shop details and choices used across the site. Edit here.
export const PHONE = '918870376158';
export const PHONE_LABEL = '88703 76158';
export const INSTAGRAM = '_sruthi_dress_house';

// Each category's photo is public/categories/<id>.jpg. "wide" ones take two places in the grid.
// "photo: false" shows a plain tile with the name instead. Remove it once the photo is added.
// The grid has four columns: keep the wide ones last so every row fills up.
// A category with no sizes skips the size question in the order form.
// WEAR and FREE are the size choices. To change one category, write its own list, such as ['L', 'XL'].
// New products in /admin start with these sizes ticked.
const WEAR = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const FREE = ['Free size'];
export const SIZES = [...WEAR, ...FREE];
export const CATEGORIES = [
  { id: 'kurtis', label: 'Avaasa brand kurtis', ask: 'Avaasa brand kurtis', sizes: WEAR },
  { id: 'feeding-nighty', label: 'Feeding nighties', sizes: WEAR },
  { id: 'feeding', label: 'Feeding frocks', sizes: WEAR },
  { id: 'feeding-kurtis', label: 'Feeding kurtis', sizes: WEAR },
  { id: 'sarees', label: 'Sarees', sizes: FREE },
  { id: 'tops', label: 'Daily wear tops', sizes: WEAR },
  { id: 'kurti-sets', label: 'Kurti sets', sizes: WEAR },
  { id: 'coord-sets', label: 'Co-ord sets', sizes: WEAR },
  { id: 'night-pants', label: 'Night pants', sizes: WEAR },
  { id: 'nightsuits', label: 'Night suits', sizes: WEAR },
  { id: 'nighties', label: 'Regular nighties', sizes: WEAR },
  { id: 'innerwear', label: 'Innerwear', sizes: WEAR },
  { id: 'leggings', label: 'Leggings', sizes: WEAR },
  { id: 'stretch-pants', label: 'Stretch pants', sizes: WEAR },
  { id: 'palazzo-pants', label: 'Palazzo pants', sizes: WEAR, wide: true },
  { id: 'frock-nighties', label: 'Frock nighties', sizes: WEAR, wide: true },
  { id: 'chudi-materials', label: 'Chudi materials', sizes: FREE, wide: true },
];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
// How a category reads in the middle of a sentence.
export const askName = (c) => c.ask ?? c.label.toLowerCase();
export const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');
// Percent off the MRP, or 0 when there is no real discount.
export const discount = (p) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);
export const whatsapp = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
