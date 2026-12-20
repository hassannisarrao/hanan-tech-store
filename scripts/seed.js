import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../server/config/db.js';
import Product from '../server/models/Product.js';
import Admin from '../server/models/Admin.js';
import { slugify } from '../shared/catalog.js';

const specList = (...entries) => entries.map(([label, value]) => ({ label, value }));

const makeProduct = ({
  name,
  brand,
  category,
  price,
  oldPrice = null,
  stock,
  art,
  colorway = 'aurora',
  shortDescription,
  tags = [],
  specs = [],
  badge = null,
  featured = false,
  isNewArrival = false,
  rating = 4.8,
  reviewCount = 42,
  warranty = '1 year warranty'
}) => ({
  name,
  slug: slugify(name),
  brand,
  category,
  price,
  oldPrice,
  stock,
  art,
  colorway,
  shortDescription,
  description: `${shortDescription} Handpicked by the Hanan team for customers who want dependable performance, clean design and genuine value. Every order is checked before dispatch and backed by local support in Saudi Arabia.`,
  tags,
  specs,
  badge,
  featured,
  isNewArrival,
  rating,
  reviewCount,
  warranty
});

const products = [
  makeProduct({
    name: 'iPhone 16 Pro Max 256GB',
    brand: 'Apple',
    category: 'smartphones',
    price: 4699,
    oldPrice: 4999,
    stock: 18,
    art: 'phone',
    colorway: 'graphite',
    shortDescription: 'Titanium flagship with a cinematic display, pro camera system and all-day battery.',
    tags: ['5G', 'Flagship', 'Titanium', 'iOS'],
    specs: specList(['Display', '6.9-inch Super Retina XDR'], ['Chipset', 'A18 Pro'], ['Storage', '256GB'], ['Camera', '48MP Fusion system']),
    badge: 'Best seller',
    featured: true,
    rating: 4.9,
    reviewCount: 186,
    warranty: '1 year Apple warranty'
  }),
  makeProduct({
    name: 'Samsung Galaxy S25 Ultra 512GB',
    brand: 'Samsung',
    category: 'smartphones',
    price: 4299,
    oldPrice: 4599,
    stock: 14,
    art: 'phone',
    colorway: 'violet',
    shortDescription: 'Galaxy AI powerhouse with a built-in S Pen, 200MP camera and bright AMOLED screen.',
    tags: ['5G', 'Galaxy AI', 'S Pen', 'Android'],
    specs: specList(['Display', '6.9-inch QHD+ AMOLED'], ['Camera', '200MP wide'], ['Storage', '512GB'], ['Battery', '5000mAh']),
    badge: 'New drop',
    featured: true,
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 142
  }),
  makeProduct({
    name: 'Xiaomi 15 Ultra',
    brand: 'Xiaomi',
    category: 'smartphones',
    price: 3199,
    stock: 12,
    art: 'phone',
    colorway: 'ocean',
    shortDescription: 'Leica-tuned cameras, flagship silicon and ultra-fast charging in a refined body.',
    tags: ['5G', 'Leica', 'Fast charge', 'Android'],
    specs: specList(['Display', '6.73-inch AMOLED'], ['Chipset', 'Snapdragon 8 Elite'], ['Camera', 'Leica quad camera'], ['Charging', '90W wired']),
    isNewArrival: true,
    rating: 4.7,
    reviewCount: 76
  }),
  makeProduct({
    name: 'Google Pixel 9 Pro XL',
    brand: 'Google',
    category: 'smartphones',
    price: 3499,
    stock: 9,
    art: 'phone',
    colorway: 'mint',
    shortDescription: 'Pure Android with Gemini AI, class-leading computational photography and seven years of updates.',
    tags: ['5G', 'Gemini AI', 'Camera', 'Android'],
    specs: specList(['Display', '6.8-inch LTPO OLED'], ['Chipset', 'Google Tensor G4'], ['Camera', '50MP triple system'], ['Updates', '7 years']),
    featured: true,
    rating: 4.8,
    reviewCount: 94
  }),
  makeProduct({
    name: 'OnePlus 13 5G',
    brand: 'OnePlus',
    category: 'smartphones',
    price: 2799,
    stock: 20,
    art: 'phone',
    colorway: 'sunset',
    shortDescription: 'Smooth 120Hz display, huge battery and flagship speed without the flagship price.',
    tags: ['5G', '120Hz', 'Fast charge', 'Android'],
    specs: specList(['Display', '6.82-inch LTPO AMOLED'], ['Chipset', 'Snapdragon 8 Elite'], ['Battery', '6000mAh'], ['Charging', '100W wired']),
    rating: 4.7,
    reviewCount: 88
  }),
  makeProduct({
    name: 'Samsung Galaxy Z Flip6',
    brand: 'Samsung',
    category: 'smartphones',
    price: 3699,
    oldPrice: 3999,
    stock: 8,
    art: 'phone',
    colorway: 'rose',
    shortDescription: 'Pocketable foldable with FlexCam, Galaxy AI and a brighter cover display.',
    tags: ['5G', 'Foldable', 'Galaxy AI', 'Android'],
    specs: specList(['Main display', '6.7-inch AMOLED'], ['Cover display', '3.4-inch Super AMOLED'], ['Storage', '256GB'], ['Camera', '50MP wide']),
    isNewArrival: true,
    rating: 4.6,
    reviewCount: 51
  }),
  makeProduct({
    name: 'Dell XPS 14 OLED',
    brand: 'Dell',
    category: 'laptops',
    price: 6499,
    stock: 10,
    art: 'laptop',
    colorway: 'graphite',
    shortDescription: 'Premium creator laptop with a stunning OLED touch display and Intel Core Ultra power.',
    tags: ['OLED', 'Creator', 'Intel', 'Windows'],
    specs: specList(['Display', '14.5-inch 3.2K OLED touch'], ['Processor', 'Intel Core Ultra 7'], ['Memory', '32GB LPDDR5x'], ['Storage', '1TB NVMe SSD']),
    badge: 'Creator pick',
    featured: true,
    rating: 4.8,
    reviewCount: 64,
    warranty: '2 years Dell warranty'
  }),
  makeProduct({
    name: 'HP Spectre x360 14',
    brand: 'HP',
    category: 'laptops',
    price: 5799,
    stock: 12,
    art: 'laptop',
    colorway: 'violet',
    shortDescription: 'Convertible premium laptop with a flexible 2-in-1 design and all-day battery.',
    tags: ['2-in-1', 'OLED', 'Intel', 'Windows'],
    specs: specList(['Display', '14-inch 2.8K OLED'], ['Processor', 'Intel Core Ultra 7'], ['Memory', '16GB'], ['Storage', '1TB NVMe SSD']),
    featured: true,
    rating: 4.7,
    reviewCount: 72
  }),
  makeProduct({
    name: 'Lenovo Yoga Pro 9i',
    brand: 'Lenovo',
    category: 'laptops',
    price: 6999,
    stock: 7,
    art: 'laptop',
    colorway: 'ocean',
    shortDescription: 'High-performance mini-LED creator machine with discrete graphics and a color-accurate screen.',
    tags: ['Mini LED', 'Creator', 'RTX', 'Windows'],
    specs: specList(['Display', '16-inch 3.2K mini-LED'], ['Processor', 'Intel Core i9'], ['Graphics', 'GeForce RTX 4060'], ['Memory', '32GB']),
    rating: 4.8,
    reviewCount: 39
  }),
  makeProduct({
    name: 'ASUS ROG Zephyrus G14',
    brand: 'ASUS',
    category: 'laptops',
    price: 7499,
    stock: 6,
    art: 'laptop',
    colorway: 'rose',
    shortDescription: 'Compact gaming laptop with a bright OLED panel, RTX graphics and a lightweight chassis.',
    tags: ['Gaming', 'OLED', 'RTX', 'Windows'],
    specs: specList(['Display', '14-inch 3K OLED 120Hz'], ['Processor', 'AMD Ryzen 9'], ['Graphics', 'GeForce RTX 4070'], ['Memory', '32GB']),
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 47
  }),
  makeProduct({
    name: 'MacBook Air 13 M4',
    brand: 'Apple',
    category: 'laptops',
    price: 4699,
    stock: 16,
    art: 'laptop',
    colorway: 'cyan',
    shortDescription: 'Silent, ultra-portable MacBook with the M4 chip, brilliant liquid retina display and long battery life.',
    tags: ['macOS', 'M4', 'Ultra portable', 'Creator'],
    specs: specList(['Display', '13.6-inch Liquid Retina'], ['Chipset', 'Apple M4'], ['Memory', '16GB unified'], ['Storage', '512GB SSD']),
    featured: true,
    rating: 4.9,
    reviewCount: 121
  }),
  makeProduct({
    name: 'Dell Alienware m16 R2',
    brand: 'Dell',
    category: 'laptops',
    price: 8999,
    stock: 5,
    art: 'laptop',
    colorway: 'graphite',
    shortDescription: 'High-refresh gaming powerhouse with advanced cooling and desktop-class graphics.',
    tags: ['Gaming', '240Hz', 'RTX', 'Windows'],
    specs: specList(['Display', '16-inch QHD+ 240Hz'], ['Processor', 'Intel Core Ultra 9'], ['Graphics', 'GeForce RTX 4080'], ['Memory', '32GB']),
    rating: 4.7,
    reviewCount: 33,
    warranty: '2 years Dell warranty'
  }),
  makeProduct({
    name: 'Anker 737 Power Bank 140W',
    brand: 'Anker',
    category: 'accessories',
    price: 549,
    stock: 40,
    art: 'powerbank',
    colorway: 'amber',
    shortDescription: 'High-capacity 140W power bank with a smart display for phones, tablets and laptops.',
    tags: ['USB-C', '140W', 'Travel', 'Power'],
    specs: specList(['Capacity', '24,000mAh'], ['Output', '140W USB-C PD 3.1'], ['Ports', '2x USB-C, 1x USB-A'], ['Display', 'Smart digital display']),
    featured: true,
    rating: 4.8,
    reviewCount: 154
  }),
  makeProduct({
    name: 'Belkin 3-in-1 MagSafe Dock',
    brand: 'Belkin',
    category: 'accessories',
    price: 429,
    stock: 35,
    art: 'charger',
    colorway: 'cyan',
    shortDescription: 'Clean bedside charging stand for iPhone, Apple Watch and AirPods with fast MagSafe alignment.',
    tags: ['MagSafe', 'Wireless', 'Dock', 'Apple'],
    specs: specList(['Phone charging', '15W MagSafe'], ['Watch charging', 'Fast charge puck'], ['Buds charging', '5W Qi pad'], ['Included', '30W adapter']),
    rating: 4.7,
    reviewCount: 89
  }),
  makeProduct({
    name: 'UGREEN USB-C 10-in-1 Hub',
    brand: 'UGREEN',
    category: 'accessories',
    price: 289,
    stock: 50,
    art: 'hub',
    colorway: 'mint',
    shortDescription: 'Expand a single USB-C port into HDMI, Ethernet, storage and 100W pass-through charging.',
    tags: ['USB-C', 'HDMI', 'Ethernet', 'Workstation'],
    specs: specList(['Video', '4K HDMI 60Hz'], ['Network', 'Gigabit Ethernet'], ['Power', '100W pass-through'], ['Data', 'USB 3.2 + SD/microSD']),
    rating: 4.6,
    reviewCount: 118
  }),
  makeProduct({
    name: 'Spigen Mag Armor Case',
    brand: 'Spigen',
    category: 'accessories',
    price: 129,
    stock: 80,
    art: 'case',
    colorway: 'graphite',
    shortDescription: 'Slim magnetic protective case with air-cushion corners and a matte grip finish.',
    tags: ['MagSafe', 'Protection', 'Slim', 'Case'],
    specs: specList(['Protection', 'Air Cushion Technology'], ['Magnet', 'Built-in MagSafe ring'], ['Finish', 'Matte anti-slip'], ['Profile', 'Slim fit']),
    rating: 4.7,
    reviewCount: 203
  }),
  makeProduct({
    name: 'DJI Osmo Mobile 7',
    brand: 'DJI',
    category: 'accessories',
    price: 499,
    stock: 22,
    art: 'camera',
    colorway: 'ocean',
    shortDescription: 'Pocket-sized smartphone gimbal with active tracking and smooth three-axis stabilization.',
    tags: ['Gimbal', 'Creator', 'Stabilizer', 'Mobile'],
    specs: specList(['Stabilization', '3-axis mechanical'], ['Tracking', 'ActiveTrack 7.0'], ['Battery', 'Up to 10 hours'], ['Mount', 'Magnetic phone clamp']),
    rating: 4.8,
    reviewCount: 57
  }),
  makeProduct({
    name: 'Anker Prime 240W GaN Charger',
    brand: 'Anker',
    category: 'accessories',
    price: 599,
    stock: 28,
    art: 'charger',
    colorway: 'violet',
    shortDescription: 'Desktop GaN charger that powers multiple laptops and phones from one compact block.',
    tags: ['GaN', '240W', 'USB-C', 'Desktop'],
    specs: specList(['Total output', '240W'], ['Ports', '4x USB-C, 2x USB-A'], ['Technology', 'GaNPrime'], ['Display', 'Live power readout']),
    isNewArrival: true,
    rating: 4.8,
    reviewCount: 44
  }),
  makeProduct({
    name: 'NVIDIA GeForce RTX 5070 Ti',
    brand: 'NVIDIA',
    category: 'components',
    price: 3899,
    stock: 7,
    art: 'gpu',
    colorway: 'mint',
    shortDescription: 'Next-generation graphics card for high-refresh 1440p gaming and AI-assisted creation.',
    tags: ['GPU', 'Gaming', 'DLSS', 'Creator'],
    specs: specList(['Memory', '16GB GDDR7'], ['Architecture', 'Blackwell'], ['Output', 'DisplayPort 2.1b, HDMI 2.1'], ['Cooling', 'Triple-fan design']),
    badge: 'Hot upgrade',
    featured: true,
    isNewArrival: true,
    rating: 4.9,
    reviewCount: 38,
    warranty: '2 years manufacturer warranty'
  }),
  makeProduct({
    name: 'AMD Ryzen 9 9950X',
    brand: 'AMD',
    category: 'components',
    price: 2399,
    stock: 11,
    art: 'cpu',
    colorway: 'amber',
    shortDescription: '16-core desktop processor built for heavy multitasking, rendering and enthusiast builds.',
    tags: ['CPU', 'AM5', '16-core', 'Creator'],
    specs: specList(['Cores', '16 cores / 32 threads'], ['Boost', 'Up to 5.7GHz'], ['Socket', 'AM5'], ['TDP', '170W']),
    rating: 4.8,
    reviewCount: 61
  }),
  makeProduct({
    name: 'Samsung 990 PRO 2TB NVMe',
    brand: 'Samsung',
    category: 'components',
    price: 799,
    stock: 30,
    art: 'ssd',
    colorway: 'ocean',
    shortDescription: 'Blazing PCIe 4.0 NVMe storage for fast game loads, large projects and responsive systems.',
    tags: ['SSD', 'NVMe', 'PCIe 4.0', 'Storage'],
    specs: specList(['Capacity', '2TB'], ['Interface', 'PCIe 4.0 x4'], ['Read speed', 'Up to 7450 MB/s'], ['Form factor', 'M.2 2280']),
    rating: 4.9,
    reviewCount: 176,
    warranty: '5 years limited warranty'
  }),
  makeProduct({
    name: 'Corsair Vengeance DDR5 64GB',
    brand: 'Corsair',
    category: 'components',
    price: 899,
    stock: 18,
    art: 'ram',
    colorway: 'violet',
    shortDescription: 'High-capacity DDR5 memory kit tuned for content creation and demanding workflows.',
    tags: ['DDR5', '64GB', 'Memory', 'Upgrade'],
    specs: specList(['Capacity', '2 x 32GB'], ['Speed', '6000MT/s'], ['Latency', 'CL30'], ['Profile', 'AMD EXPO / Intel XMP']),
    rating: 4.7,
    reviewCount: 82
  }),
  makeProduct({
    name: 'Noctua NH-D15 G2',
    brand: 'Noctua',
    category: 'components',
    price: 499,
    stock: 16,
    art: 'cooler',
    colorway: 'graphite',
    shortDescription: 'Flagship dual-tower air cooler with quiet fans and excellent thermal headroom.',
    tags: ['Cooling', 'Quiet', 'Air cooler', 'PC'],
    specs: specList(['Design', 'Dual-tower heatsink'], ['Fans', '2x NF-A14x25 G2'], ['Compatibility', 'Intel LGA1851 / AMD AM5'], ['Noise', 'Low-noise adapters included']),
    rating: 4.9,
    reviewCount: 69,
    warranty: '6 years manufacturer warranty'
  }),
  makeProduct({
    name: 'ASUS ROG Strix X870E-E',
    brand: 'ASUS',
    category: 'components',
    price: 1799,
    stock: 9,
    art: 'motherboard',
    colorway: 'rose',
    shortDescription: 'Feature-rich AM5 motherboard with Wi-Fi 7, PCIe 5.0 and robust power delivery.',
    tags: ['Motherboard', 'AM5', 'Wi-Fi 7', 'PCIe 5.0'],
    specs: specList(['Socket', 'AMD AM5'], ['Chipset', 'X870E'], ['Networking', 'Wi-Fi 7 + 5Gb LAN'], ['Expansion', 'PCIe 5.0 x16']),
    isNewArrival: true,
    rating: 4.7,
    reviewCount: 29
  }),
  makeProduct({
    name: 'Sony WH-1000XM6',
    brand: 'Sony',
    category: 'audio',
    price: 1399,
    stock: 20,
    art: 'buds',
    colorway: 'graphite',
    shortDescription: 'Industry-leading noise cancelling headphones with rich sound and comfortable all-day wear.',
    tags: ['ANC', 'Headphones', 'Bluetooth', 'Travel'],
    specs: specList(['Noise cancelling', 'Adaptive ANC'], ['Battery', 'Up to 30 hours'], ['Audio', 'LDAC + Hi-Res'], ['Charging', 'USB-C fast charge']),
    badge: 'Editor choice',
    featured: true,
    rating: 4.9,
    reviewCount: 211
  }),
  makeProduct({
    name: 'JBL Charge 6',
    brand: 'JBL',
    category: 'audio',
    price: 549,
    stock: 32,
    art: 'speaker',
    colorway: 'sunset',
    shortDescription: 'Rugged portable speaker with bold bass, waterproof protection and power-bank charging.',
    tags: ['Bluetooth', 'Waterproof', 'Portable', 'Speaker'],
    specs: specList(['Battery', 'Up to 28 hours'], ['Protection', 'IP68'], ['Output', '45W'], ['Extra', 'Built-in power bank']),
    rating: 4.7,
    reviewCount: 134
  }),
  makeProduct({
    name: 'Apple AirPods Pro 3',
    brand: 'Apple',
    category: 'audio',
    price: 999,
    stock: 25,
    art: 'buds',
    colorway: 'cyan',
    shortDescription: 'Compact wireless earbuds with stronger ANC, adaptive audio and a refined fit.',
    tags: ['ANC', 'Earbuds', 'Apple', 'Wireless'],
    specs: specList(['Noise control', 'Adaptive ANC'], ['Chip', 'Apple H3'], ['Battery', 'Up to 8 hours'], ['Case', 'USB-C MagSafe case']),
    isNewArrival: true,
    rating: 4.8,
    reviewCount: 96
  }),
  makeProduct({
    name: 'Apple Watch Series 11',
    brand: 'Apple',
    category: 'wearables',
    price: 1699,
    stock: 15,
    art: 'watch',
    colorway: 'rose',
    shortDescription: 'Advanced health, fitness and safety features in a bright always-on wearable.',
    tags: ['Smartwatch', 'Health', 'GPS', 'Apple'],
    specs: specList(['Display', 'Always-on Retina'], ['Health', 'ECG + blood oxygen'], ['Connectivity', 'GPS + Cellular option'], ['Protection', 'Water resistant']),
    featured: true,
    rating: 4.8,
    reviewCount: 108
  }),
  makeProduct({
    name: 'Samsung Galaxy Watch8 Classic',
    brand: 'Samsung',
    category: 'wearables',
    price: 1299,
    stock: 18,
    art: 'watch',
    colorway: 'ocean',
    shortDescription: 'Rotating-bezel smartwatch with Galaxy AI coaching and deep Android integration.',
    tags: ['Smartwatch', 'Galaxy AI', 'Android', 'Health'],
    specs: specList(['Display', 'Super AMOLED'], ['Bezel', 'Physical rotating bezel'], ['Health', 'BioActive sensor'], ['OS', 'Wear OS']),
    rating: 4.6,
    reviewCount: 73
  }),
  makeProduct({
    name: 'Oura Ring 4',
    brand: 'Oura',
    category: 'wearables',
    price: 1399,
    stock: 12,
    art: 'ring',
    colorway: 'graphite',
    shortDescription: 'Screen-free smart ring that tracks sleep, readiness and activity with subtle design.',
    tags: ['Smart ring', 'Sleep', 'Health', 'Minimal'],
    specs: specList(['Material', 'Titanium'], ['Battery', 'Up to 8 days'], ['Sensors', 'Red + infrared LEDs'], ['Water resistance', 'Up to 100m']),
    isNewArrival: true,
    rating: 4.7,
    reviewCount: 52
  }),
  makeProduct({
    name: 'Meta Ray-Ban Display Glasses',
    brand: 'Meta',
    category: 'new-tech',
    price: 1899,
    stock: 8,
    art: 'glasses',
    colorway: 'violet',
    shortDescription: 'Everyday smart glasses with a private in-lens display, camera and hands-free AI assistance.',
    tags: ['AI', 'XR', 'Smart glasses', 'Future tech'],
    specs: specList(['Display', 'In-lens color display'], ['Camera', '12MP ultra-wide'], ['Audio', 'Open-ear speakers'], ['Assistant', 'Meta AI']),
    badge: 'Future tech',
    featured: true,
    isNewArrival: true,
    rating: 4.6,
    reviewCount: 24
  }),
  makeProduct({
    name: 'TP-Link Wi-Fi 7 Tri-Band Router',
    brand: 'TP-Link',
    category: 'new-tech',
    price: 899,
    stock: 14,
    art: 'router',
    colorway: 'cyan',
    shortDescription: 'Multi-gig Wi-Fi 7 router built for dense smart homes, gaming and fast local transfers.',
    tags: ['Wi-Fi 7', 'Multi-gig', 'Smart home', 'Networking'],
    specs: specList(['Standard', 'Wi-Fi 7 BE9300'], ['Ports', '2.5G WAN + LAN'], ['Bands', 'Tri-band'], ['Security', 'HomeShield']),
    rating: 4.7,
    reviewCount: 41
  }),
  makeProduct({
    name: 'AI Voice Recorder & Transcriber',
    brand: 'Plaud',
    category: 'new-tech',
    price: 749,
    stock: 19,
    art: 'ai',
    colorway: 'mint',
    shortDescription: 'Credit-card-sized recorder that turns meetings and lectures into searchable AI notes.',
    tags: ['AI', 'Productivity', 'Recorder', 'Transcription'],
    specs: specList(['Recording', 'Dual-mode microphones'], ['Storage', '64GB'], ['AI', 'Summaries + mind maps'], ['Battery', 'Up to 30 hours']),
    isNewArrival: true,
    rating: 4.6,
    reviewCount: 36
  }),
  makeProduct({
    name: 'DJI Mini 5 Pro Drone',
    brand: 'DJI',
    category: 'new-tech',
    price: 3299,
    stock: 6,
    art: 'drone',
    colorway: 'sunset',
    shortDescription: 'Sub-249g camera drone with 4K HDR video, omnidirectional sensing and long-range transmission.',
    tags: ['Drone', '4K', 'Creator', 'Travel'],
    specs: specList(['Camera', '1-inch CMOS 4K HDR'], ['Flight time', 'Up to 36 minutes'], ['Sensing', 'Omnidirectional obstacle sensing'], ['Weight', 'Under 249g']),
    rating: 4.8,
    reviewCount: 28
  }),
  makeProduct({
    name: 'Lenovo Portable 4K Monitor',
    brand: 'Lenovo',
    category: 'new-tech',
    price: 1199,
    stock: 13,
    art: 'monitor',
    colorway: 'ocean',
    shortDescription: 'Slim USB-C portable display that adds a crisp second screen anywhere you work.',
    tags: ['4K', 'Portable', 'USB-C', 'Workstation'],
    specs: specList(['Display', '15.6-inch 4K IPS'], ['Connectivity', '2x USB-C + HDMI'], ['Cover', 'Magnetic stand'], ['Weight', 'Under 900g']),
    rating: 4.6,
    reviewCount: 47
  }),
  makeProduct({
    name: 'Logitech MX Keys & Mouse Combo',
    brand: 'Logitech',
    category: 'new-tech',
    price: 699,
    stock: 24,
    art: 'keyboard',
    colorway: 'amber',
    shortDescription: 'Premium low-profile keyboard and precision mouse for clean, productive multi-device desks.',
    tags: ['Keyboard', 'Mouse', 'Productivity', 'Wireless'],
    specs: specList(['Keyboard', 'Backlit low-profile keys'], ['Mouse', '8K DPI precision sensor'], ['Connection', 'Bluetooth + Bolt USB'], ['Devices', 'Multi-device Easy-Switch']),
    rating: 4.8,
    reviewCount: 92
  })
];

async function seed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in your .env file before seeding.');
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: { name: 'Hanan Owner', email: email.toLowerCase(), passwordHash, role: 'owner' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Product.bulkWrite(
    products.map((product) => ({
      updateOne: {
        filter: { slug: product.slug },
        update: { $set: product },
        upsert: true
      }
    }))
  );

  const totalProducts = await Product.countDocuments();
  console.log(`Seed complete: ${products.length} catalog items synced, ${totalProducts} total products in MongoDB.`);
  console.log(`Admin login: ${email.toLowerCase()}`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
