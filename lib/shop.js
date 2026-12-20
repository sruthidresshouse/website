// Shop details and choices used across the site. Edit here.
export const PHONE = '918870376158';
export const PHONE_LABEL = '88703 76158';
export const INSTAGRAM = '_sruthi_dress_house';

// Each category's photo is public/categories/<id>.jpg. "wide" ones take two places in the grid.
// A category with no sizes skips the size question in the order form.
export const CATEGORIES = [
  { id: 'kurtis', label: 'Avaasa brand kurtis', ask: 'Avaasa brand kurtis', sizes: ['M', 'L', 'XL', 'XXL'] },
  { id: 'feeding-nighty', label: 'Feeding nighties', sizes: ['XL', 'XXL', 'XXXL'] },
  { id: 'feeding', label: 'Feeding frocks', sizes: ['XL', 'XXL', 'XXXL'] },
  { id: 'feeding-kurtis', label: 'Feeding kurtis', sizes: ['XL', 'XXL', 'XXXL'] },
  { id: 'sarees', label: 'Sarees', sizes: [] },
  { id: 'tops', label: 'Daily wear tops', sizes: [] },
  { id: 'kurti-sets', label: 'Kurti sets', sizes: [] },
  { id: 'coord-sets', label: 'Co-ord sets', sizes: [] },
  { id: 'night-pants', label: 'Night pants', sizes: [] },
  { id: 'nightsuits', label: 'Night suits', sizes: [] },
  { id: 'nighties', label: 'Regular nighties', sizes: ['XL', 'XXL', 'XXXL'] },
  { id: 'innerwear', label: 'Innerwear', sizes: [] },
  { id: 'frock-nighties', label: 'Frock nighties', sizes: ['XL', 'XXL', 'XXXL'], wide: true },
  { id: 'chudi-materials', label: 'Chudi materials', sizes: [], wide: true },
];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free size'];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
// How a category reads in the middle of a sentence.
export const askName = (c) => c.ask ?? c.label.toLowerCase();
export const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const whatsapp = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
