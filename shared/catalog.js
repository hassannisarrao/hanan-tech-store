export const CATEGORIES = [
  { id: 'smartphones', label: 'Smartphones', icon: 'Smartphone', blurb: 'Flagship phones & foldables', accent: '#55e6ff' },
  { id: 'laptops', label: 'Laptops', icon: 'Laptop', blurb: 'Dell, HP, Lenovo & more', accent: '#9b7bff' },
  { id: 'accessories', label: 'Accessories', icon: 'Cable', blurb: 'Chargers, cases & hubs', accent: '#8ef0c5' },
  { id: 'components', label: 'PC Parts', icon: 'Cpu', blurb: 'GPUs, CPUs, SSDs & RAM', accent: '#ffb86b' },
  { id: 'audio', label: 'Audio', icon: 'Headphones', blurb: 'Headphones & speakers', accent: '#ff8fab' },
  { id: 'wearables', label: 'Wearables', icon: 'Watch', blurb: 'Watches, rings & bands', accent: '#f6cc77' },
  { id: 'new-tech', label: 'New Tech', icon: 'Sparkles', blurb: 'AI, XR & smart gadgets', accent: '#7dd3fc' }
];

export const CATEGORY_VALUES = CATEGORIES.map((category) => category.id);

export const TONES = {
  aurora: { a: '#55e6ff', b: '#8b5cf6', c: '#071426' },
  violet: { a: '#b388ff', b: '#ff7ac6', c: '#120b2b' },
  ocean: { a: '#38bdf8', b: '#2563eb', c: '#06152e' },
  sunset: { a: '#ffb86b', b: '#ff6b8b', c: '#25101c' },
  mint: { a: '#8ef0c5', b: '#22c55e', c: '#061b17' },
  graphite: { a: '#cbd5e1', b: '#64748b', c: '#0b101a' },
  amber: { a: '#f6cc77', b: '#f59e0b', c: '#1c1408' },
  rose: { a: '#ff8fab', b: '#f43f5e', c: '#210b18' },
  cyan: { a: '#67e8f9', b: '#06b6d4', c: '#06212a' }
};

export const TONE_VALUES = Object.keys(TONES);

export const ART_ICONS = {
  phone: 'Smartphone',
  laptop: 'Laptop',
  charger: 'BatteryCharging',
  cable: 'Cable',
  case: 'Shield',
  hub: 'Usb',
  powerbank: 'BatteryFull',
  buds: 'Headphones',
  speaker: 'Speaker',
  watch: 'Watch',
  ring: 'CircleDot',
  glasses: 'Glasses',
  camera: 'Camera',
  drone: 'Plane',
  router: 'Router',
  wifi: 'Wifi',
  gpu: 'Gamepad2',
  cpu: 'Cpu',
  ssd: 'HardDrive',
  ram: 'MemoryStick',
  cooler: 'Fan',
  motherboard: 'CircuitBoard',
  keyboard: 'Keyboard',
  mouse: 'Mouse',
  monitor: 'Monitor',
  ai: 'Sparkles',
  robot: 'Bot',
  box: 'Package'
};

export const PRODUCT_ART_VALUES = Object.keys(ART_ICONS);

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name A–Z' }
];

export const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

export const COUPONS = {
  HANAN10: { code: 'HANAN10', label: '10% off your order', percent: 10 },
  WELCOME5: { code: 'WELCOME5', label: '5% welcome discount', percent: 5 }
};

export const SHIPPING_FREE_THRESHOLD = 1000;
export const SHIPPING_FEE = 35;

export const PAYMENT_METHODS = [
  { value: 'card', label: 'Card (Mada / Visa / Mastercard)', icon: 'CreditCard' },
  { value: 'cash-on-delivery', label: 'Cash on delivery', icon: 'Banknote' },
  { value: 'bank-transfer', label: 'Bank transfer', icon: 'Landmark' }
];

export const PAYMENT_METHOD_VALUES = PAYMENT_METHODS.map((method) => method.value);

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
