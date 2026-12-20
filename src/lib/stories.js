export const STORIES_STORAGE_KEY = 'hanan-stories-config-v2';

export const DEFAULT_STORIES = [
  {
    id: 'smartphones',
    label: 'Smartphones',
    icon: 'Smartphone',
    badge: 'FLAGSHIP DEALS',
    discount: 'UP TO 25% OFF',
    title: 'Flagship Smartphones 2026',
    subtitle: 'iPhone 16 Pro Max, Samsung Galaxy S24 Ultra & Foldables with official warranty',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #f43f5e, #a855f7, #38bdf8)'
  },
  {
    id: 'laptops',
    label: 'Laptops',
    icon: 'Laptop',
    badge: 'POWER WORKSTATIONS',
    discount: 'SAVE SAR 600',
    title: 'Dell, HP & MacBook Pro',
    subtitle: 'Ultra-thin M4 MacBooks, Dell XPS 15 & Gaming Laptops with RTX 4090',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #38bdf8, #818cf8, #34d399)'
  },
  {
    id: 'accessories',
    label: 'Accessories',
    icon: 'Cable',
    badge: 'FAST CHARGING',
    discount: 'FLAT 20% OFF',
    title: 'GaN Chargers & Hubs',
    subtitle: 'Anker 140W GaN Chargers, MagSafe Stands & 10Gbps Thunderbolt Hubs',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #10b981, #0284c7, #a855f7)'
  },
  {
    id: 'components',
    label: 'PC Parts',
    icon: 'Cpu',
    badge: 'GAMING RIGS',
    discount: 'EXCLUSIVE BUNDLES',
    title: 'NVIDIA RTX & Intel Core Ultra',
    subtitle: 'High-speed PCIe 5.0 NVMe SSDs, DDR5 Memory & Custom Cooling Systems',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #f59e0b, #ef4444, #a855f7)'
  },
  {
    id: 'audio',
    label: 'Audio',
    icon: 'Headphones',
    badge: 'HI-RES SOUND',
    discount: 'SAVE 30%',
    title: 'Noise Cancelling Audio',
    subtitle: 'Sony WH-1000XM5, Bose QuietComfort & Spatial Audio Wireless Earbuds',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #ec4899, #f43f5e, #38bdf8)'
  },
  {
    id: 'wearables',
    label: 'Wearables',
    icon: 'Watch',
    badge: 'SMART TRACKING',
    discount: 'SPECIAL OFFER',
    title: 'Apple Watch & Ultra Tech',
    subtitle: 'AMOLED Smartwatches, Health Sensors & Titanium Fitness Bands',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #f59e0b, #10b981, #38bdf8)'
  },
  {
    id: 'new-tech',
    label: 'New Tech',
    icon: 'Sparkles',
    badge: 'FUTURE VISION',
    discount: 'NEW ARRIVALS',
    title: 'AI, XR & Smart Home',
    subtitle: 'VR Headsets, AI Assistant Hardware & Smart Automation Gadgets',
    image: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1000&q=80',
    ringGradient: 'linear-gradient(135deg, #818cf8, #ec4899, #10b981)'
  }
];

export function getStoredStories() {
  try {
    const raw = localStorage.getItem(STORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_STORIES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_STORIES;
    
    // Merge saved stories with defaults to ensure all fields exist
    return DEFAULT_STORIES.map((def) => {
      const found = parsed.find((item) => item.id === def.id);
      return found ? { ...def, ...found } : def;
    });
  } catch {
    return DEFAULT_STORIES;
  }
}

export function saveStories(nextStories) {
  try {
    localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(nextStories));
    window.dispatchEvent(new CustomEvent('hanan-stories-updated'));
  } catch (err) {
    console.error('Failed to save stories:', err);
  }
}
