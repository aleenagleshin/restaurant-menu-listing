
import { AppData, Category, Combo, MenuItem, Offer, RestaurantSettings } from "../types";
import DirhamsIcon from '../public/icons/dirham.png';
const STORAGE_KEYS = {
  ITEMS: 'gourmet_items',
  CATEGORIES: 'gourmet_categories',
  OFFERS: 'gourmet_offers',
  COMBOS: 'gourmet_combos',
  SETTINGS: 'gourmet_settings',
  INIT: 'gourmet_initialized',
  FAVORITES: 'gourmet_user_favorites',
  ADMIN_SESSION: 'gourmet_admin_session'
};

const DEFAULT_SETTINGS: RestaurantSettings = {
  name: { en: 'Gourmet Haven', ar: 'ملاذ الذواقة' },
  logo: 'https://cdn-icons-png.flaticon.com/512/1046/1046771.png',
  currency: DirhamsIcon,   // use image path
  currencyCode: 'AED',             // must be AED
  currencyStyle: 'icon',           // 'icon' instead of 'symbol'
  theme: 'light',
  defaultLanguage: 'en'
};


const SEED_CATEGORIES: Category[] = [
  { id: 'c1', name: { en: 'Starters', ar: 'مقبلات' }, createdAt: Date.now() },
  { id: 'c2', name: { en: 'Main Course', ar: 'الطبق الرئيسي' }, createdAt: Date.now() },
  { id: 'c3', name: { en: 'Desserts', ar: 'حلويات' }, createdAt: Date.now() },
];

const SEED_ITEMS: MenuItem[] = [
  {
    id: 'i1',
    name: { en: 'Truffle Mushroom Soup', ar: 'شوربة الفطر بالكمأة' },
    description: { en: 'Creamy wild mushroom soup with truffle oil.', ar: 'شوربة فطر بري كريمية مع زيت الكمأة.' },
    ingredients: { en: 'Mushrooms, Cream, Truffle Oil, Garlic', ar: 'فطر، كريمة، زيت كمأة، ثوم' },
    authenticNotes: { en: 'Made with french wild mushrooms.', ar: 'محضرة من الفطر البري الفرنسي.' },
    price: 12,
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=800&auto=format&fit=crop',
    categoryId: 'c1',
    isAvailable: true,
    isPopular: true,
    isNew: false,
    isVegetarian: true,
    isSpicy: false,
    tags: ['Soup'],
    reviews: [{ id: 'r1', customerName: 'John', rating: 5, comment: 'Amazing!', date: new Date().toISOString() }],
    createdAt: Date.now()
  },
  {
    id: 'i2',
    name: { en: 'Spicy Grilled Chicken', ar: 'دجاج مشوي حار' },
    description: { en: 'Char-grilled chicken breast with peri-peri sauce.', ar: 'صدر دجاج مشوي على الفحم مع صلصة بيري بيري.' },
    ingredients: { en: 'Chicken, Chili, Lime, Herbs', ar: 'دجاج، فلفل حار، ليمون، أعشاب' },
    authenticNotes: { en: 'High spice level.', ar: 'مستوى حرارة عالي.' },
    price: 24,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=800&auto=format&fit=crop',
    categoryId: 'c2',
    isAvailable: true,
    isPopular: false,
    isNew: true,
    isVegetarian: false,
    isSpicy: true,
    tags: ['Grill'],
    reviews: [],
    createdAt: Date.now()
  },
  {
    id: 'i3',
    name: { en: 'Chocolate Lava Cake', ar: 'كيكة الشوكولاتة' },
    description: { en: 'Warm chocolate cake with a gooey molten center.', ar: 'كيكة شوكولاتة دافئة مع قلب سائل.' },
    ingredients: { en: 'Chocolate, Butter, Eggs, Sugar', ar: 'شوكولاتة، زبدة، بيض، سكر' },
    authenticNotes: { en: 'Best served with vanilla ice cream.', ar: 'يفضل تقديمه مع آيس كريم فانيليا.' },
    price: 15,
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=800&auto=format&fit=crop',
    categoryId: 'c3',
    isAvailable: true,
    isPopular: true,
    isNew: false,
    isVegetarian: true,
    isSpicy: false,
    tags: ['Dessert'],
    reviews: [],
    createdAt: Date.now()
  }
];

const SEED_OFFERS: Offer[] = [
  {
    id: 'o1',
    title: { en: 'Lunch Special', ar: 'عرض الغداء' },
    description: { en: 'Get 20% off on all main courses', ar: 'خصم 20٪ على جميع الأطباق الرئيسية' },
    price: 20,
    originalPrice: 25,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop',
    tag: 'Today',
    createdAt: Date.now()
  }
];

const SEED_COMBOS: Combo[] = [
  {
    id: 'cm1',
    name: { en: 'Soup & Salad Combo', ar: 'كومبو الشوربة والسلطة' },
    itemsIncluded: ['i1'],
    price: 18,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop',
    createdAt: Date.now()
  }
];

// In-memory fallback for environments where localStorage is blocked (SecurityError)
const memoryStore: Record<string, string> = {};

const SafeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === 'undefined') return memoryStore[key] || null;
      // Accessing window.localStorage might throw SecurityError immediately in some iframes
      const storage = window.localStorage;
      return storage.getItem(key);
    } catch (e) {
      console.warn('LocalStorage access denied, falling back to memory storage');
      return memoryStore[key] || null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      if (typeof window === 'undefined') {
        memoryStore[key] = value;
        return;
      }
      window.localStorage.setItem(key, value);
    } catch (e) {
      memoryStore[key] = value;
    }
  },
  removeItem: (key: string) => {
    try {
      if (typeof window === 'undefined') {
        delete memoryStore[key];
        return;
      }
      window.localStorage.removeItem(key);
    } catch (e) {
      delete memoryStore[key];
    }
  }
};

export const StorageService = {
  init: () => {
    if (!SafeStorage.getItem(STORAGE_KEYS.INIT)) {
      SafeStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
      SafeStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(SEED_ITEMS));
      SafeStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      SafeStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(SEED_OFFERS));
      SafeStorage.setItem(STORAGE_KEYS.COMBOS, JSON.stringify(SEED_COMBOS));
      SafeStorage.setItem(STORAGE_KEYS.INIT, 'true');
    }
  },

  getSettings: (): RestaurantSettings => {
    const data = SafeStorage.getItem(STORAGE_KEYS.SETTINGS);
    const settings = data ? JSON.parse(data) : {};

    // Provide defaults for missing properties
    return {
      name: settings.name || { en: 'My Restaurant' }, // Replace with proper default
      logo: settings.logo || '/images/default-logo.png',
      theme: settings.theme || 'light',
      defaultLanguage: settings.defaultLanguage || 'en',

      // Currency configuration → force AED
      currencyCode: 'AED',
      currencyStyle: settings.currencyStyle || 'icon', // 'icon' instead of 'symbol'
      currency: settings.currency || './icons/dirham.png', // Use your image path
    };
  },


  saveSettings: (settings: RestaurantSettings) => SafeStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)),

  getItems: (): MenuItem[] => JSON.parse(SafeStorage.getItem(STORAGE_KEYS.ITEMS) || '[]'),
  saveItems: (items: MenuItem[]) => SafeStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items)),

  getCategories: (): Category[] => JSON.parse(SafeStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]'),
  saveCategories: (cats: Category[]) => SafeStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cats)),

  getOffers: (): Offer[] => JSON.parse(SafeStorage.getItem(STORAGE_KEYS.OFFERS) || '[]'),
  saveOffers: (offers: Offer[]) => SafeStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers)),

  getCombos: (): Combo[] => JSON.parse(SafeStorage.getItem(STORAGE_KEYS.COMBOS) || '[]'),
  saveCombos: (combos: Combo[]) => SafeStorage.setItem(STORAGE_KEYS.COMBOS, JSON.stringify(combos)),

  // Favorites
  getFavorites: (): string[] => JSON.parse(SafeStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]'),
  saveFavorites: (ids: string[]) => SafeStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(ids)),

  // Admin Session
  getAdminSession: (): boolean => !!SafeStorage.getItem(STORAGE_KEYS.ADMIN_SESSION),
  setAdminSession: (isActive: boolean) => {
    if (isActive) SafeStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
    else SafeStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
  },
  clearAdminSession: () => SafeStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION)
};
