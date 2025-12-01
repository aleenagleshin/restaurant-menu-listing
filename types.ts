
export type Language = 'en' | 'ar';

export interface LocalizedString {
  en: string;
  ar: string;
}

export interface Review {
  id: string;
  rating: number; // 1-5
  comment: string;
  customerName: string;
  date: string;
}

export interface MenuItem {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  ingredients: LocalizedString;
  authenticNotes: LocalizedString; // Chef's notes, spicy level, etc.
  price: number;
  image: string; // Base64 or URL
  categoryId: string;
  isAvailable: boolean;
  isPopular: boolean;
  isNew: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  tags: string[];
  reviews: Review[];
  createdAt: number;
}

export interface Category {
  id: string;
  name: LocalizedString;
  createdAt: number;
}

export interface Offer {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  price: number;
  originalPrice: number;
  image: string;
  tag: 'Today' | 'Limited' | 'Hot';
  createdAt: number;
}

export interface Combo {
  id: string;
  name: LocalizedString;
  itemsIncluded: string[]; // IDs of MenuItems
  price: number;
  image: string;
  createdAt: number;
}

export interface RestaurantSettings {
  name: LocalizedString;
  logo: string;
  currency: string; // The actual display string (e.g. "$" or "AED")
  currencyCode:  'AED'; // The selected currency
  currencyStyle: 'text' | 'icon';
    theme: 'light' | 'dark';
  defaultLanguage: Language;
}

export interface AppData {
  items: MenuItem[];
  categories: Category[];
  offers: Offer[];
  combos: Combo[];
  settings: RestaurantSettings;
}
