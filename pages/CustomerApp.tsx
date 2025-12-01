
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Globe, Star, Info, Flame, Leaf, ArrowRight, Tag, Lock, Heart, X, Check, Package } from 'lucide-react';
import { StorageService } from '../services/storage';
import { Category, MenuItem, RestaurantSettings, Offer, Combo, LocalizedString, Review } from '../types';
import { Button } from '../components/SharedComponents';
import { useNavigate } from 'react-router-dom';

export const CustomerApp = () => {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<RestaurantSettings>(StorageService.getSettings());
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [lang, setLang] = useState<'en' | 'ar'>(settings.defaultLanguage);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selection States for Modals
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedCombo, setSelectedCombo] = useState<Combo | null>(null);

  // Favorites State
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);

  const navigate = useNavigate();

  // Initial Data Load
  useEffect(() => {
    const loadData = () => {
      setItems(StorageService.getItems());
      setCategories(StorageService.getCategories());
      setOffers(StorageService.getOffers());
      setCombos(StorageService.getCombos());
      setSettings(StorageService.getSettings());
      setFavorites(StorageService.getFavorites());
      setLang(StorageService.getSettings().defaultLanguage);
    };
    loadData();

    // Splash screen timer
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const getLocalized = (obj: LocalizedString) => obj ? obj[lang] : '';
  const isRTL = lang === 'ar';

  const toggleLang = () => setLang(prev => prev === 'en' ? 'ar' : 'en');

  // Favorites Logic
  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    let newFavs;
    if (favorites.includes(id)) {
      newFavs = favorites.filter(fid => fid !== id);
    } else {
      newFavs = [...favorites, id];
    }
    setFavorites(newFavs);
    StorageService.saveFavorites(newFavs);
  };

  // Filter Items
  const filteredItems = items.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    const matchesSearch = getLocalized(item.name).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && item.isAvailable;
  });

  const getCategoryName = (id: string) => {
    const cat = categories.find(c => c.id === id);
    return cat ? getLocalized(cat.name) : '';
  };

  const handleAddReview = (itemId: string, rating: number, comment: string, name: string) => {
    const updatedItems = items.map(i => {
      if (i.id === itemId) {
        const newReview: Review = {
          id: Date.now().toString(),
          rating,
          comment,
          customerName: name,
          date: new Date().toISOString()
        };
        return { ...i, reviews: [newReview, ...i.reviews] };
      }
      return i;
    });
    setItems(updatedItems);
    StorageService.saveItems(updatedItems);
    // Update selected item to reflect new review immediately
    const updatedSelected = updatedItems.find(i => i.id === itemId);
    if (updatedSelected) setSelectedItem(updatedSelected);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {settings.logo && <img src={settings.logo} alt="Logo" className="w-32 h-32 object-contain mx-auto mb-4" />}
          <h1 className="text-3xl font-serif font-bold text-gray-900">{getLocalized(settings.name)}</h1>
          <p className="text-gray-500 mt-2 tracking-widest uppercase text-xs">Loading Experience</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white shadow-sm transition-all">
        <div className="px-4 py-3 flex justify-between items-center max-w-md mx-auto">
          <div className="flex items-center gap-2">
            {settings.logo && <img src={settings.logo} className="w-8 h-8 rounded-full border border-gray-100 object-cover" />}
            <h1 className="font-serif font-bold text-lg text-gray-800">{getLocalized(settings.name)}</h1>
          </div>
          <button onClick={toggleLang} className="flex items-center gap-1 text-sm font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            <Globe size={14} /> {lang === 'en' ? 'AR' : 'EN'}
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-3 max-w-md mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder={lang === 'en' ? "Search dishes..." : "ابحث عن طبق..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-2.5 text-gray-400`} size={16} />
          </div>
        </div>

        {/* Categories Tab */}
        <div className="border-t border-gray-100 overflow-x-auto no-scrollbar pb-0">
          <div className="flex px-4 py-2 gap-4 max-w-md mx-auto whitespace-nowrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`pb-2 text-sm font-medium transition-colors border-b-2 ${selectedCategory === 'all' ? 'text-emerald-600 border-emerald-600' : 'text-gray-500 border-transparent'}`}
            >
              {lang === 'en' ? 'All' : 'الكل'}
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`pb-2 text-sm font-medium transition-colors border-b-2 ${selectedCategory === cat.id ? 'text-emerald-600 border-emerald-600' : 'text-gray-500 border-transparent'}`}
              >
                {getLocalized(cat.name)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto pb-24 px-4 pt-4 space-y-8">

        {/* Offers Carousel */}
        {selectedCategory === 'all' && !searchQuery && offers.length > 0 && (
          <section>
            <h2 className="text-lg font-bold font-serif mb-3 flex items-center gap-2">
              <Tag size={18} className="text-orange-500" />
              {lang === 'en' ? "Special Offers" : "عروض خاصة"}
            </h2>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
              {offers.map(offer => (
                <div
                  key={offer.id}
                  onClick={() => setSelectedOffer(offer)}
                  className="min-w-[280px] h-[160px] relative rounded-xl overflow-hidden shadow-lg flex-shrink-0 bg-gray-200 cursor-pointer active:scale-95 transition-transform"
                >
                  <img src={offer.image} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-4">
                    <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full w-fit mb-1">{offer.tag}</span>
                    <h3 className="text-white font-bold">{getLocalized(offer.title)}</h3>
                    <div className="flex gap-2 items-baseline">
                      <span className="text-white font-bold text-lg">{settings.currency}{offer.price}</span>
                      {offer.originalPrice > offer.price && <span className="text-gray-300 text-sm line-through">{settings.currency}{offer.originalPrice}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Combos */}
        {selectedCategory === 'all' && !searchQuery && combos.length > 0 && (
          <section>
            <h2 className="text-lg font-bold font-serif mb-3">{lang === 'en' ? "Combos" : "وجبات كومبو"}</h2>
            <div className="grid grid-cols-2 gap-3">
              {combos.map(combo => (
                <div
                  key={combo.id}
                  onClick={() => setSelectedCombo(combo)}
                  className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all active:scale-95"
                >
                  <div className="h-24 rounded-lg overflow-hidden mb-2 bg-gray-100">
                    {combo.image && <img src={combo.image} className="w-full h-full object-cover" />}
                  </div>
                  <h3 className="font-bold text-sm text-gray-800 leading-tight">{getLocalized(combo.name)}</h3>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="font-bold text-emerald-700">{settings.currency}{combo.price}</span>
                    <button className="bg-emerald-100 text-emerald-700 p-1 rounded-full"><ArrowRight size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Menu Items */}
        <section>
          <h2 className="text-lg font-bold font-serif mb-3">
            {selectedCategory === 'all' ? (lang === 'en' ? "Menu" : "القائمة") : getCategoryName(selectedCategory)}
          </h2>
          <div className="space-y-4">
            {filteredItems.map(item => (
              <motion.div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex gap-3 cursor-pointer hover:shadow-md transition-shadow relative"
                whileTap={{ scale: 0.98 }}
              >
                <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden relative">
                  <img src={item.image} alt="food" className="w-full h-full object-cover" loading="lazy" />
                  {item.isPopular && (
                    <span className="absolute top-1 left-1 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                      <Star size={8} className="inline mr-0.5" fill="currentColor" />
                      Pop
                    </span>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    {/* Increased padding right (pr-12) to prevent price colliding with absolute heart icon */}
                    <div className="flex justify-between items-start pr-12">
                      <h3 className="font-bold text-gray-900 line-clamp-1">{getLocalized(item.name)}</h3>
                      <span className="font-bold text-emerald-700 whitespace-nowrap">{settings.currency}{item.price}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{getLocalized(item.description)}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {item.isSpicy && <Flame size={14} className="text-red-500" />}
                    {item.isVegetarian && <Leaf size={14} className="text-green-500" />}
                    {item.isNew && <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 rounded">NEW</span>}
                  </div>
                </div>
                <button
                  onClick={(e) => toggleFavorite(item.id, e)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-gray-50 hover:bg-red-50 transition-colors z-10"
                >
                  <Heart size={16} className={favorites.includes(item.id) ? "fill-red-500 text-red-500" : "text-gray-400"} />
                </button>
              </motion.div>
            ))}
            {filteredItems.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <p>{lang === 'en' ? "No items found." : "لا توجد عناصر."}</p>
              </div>
            )}
          </div>
        </section>

        {/* Footer Admin Link */}
        <footer className="text-center pt-8 border-t border-gray-100 mt-8">
          <button
            onClick={() => navigate('/admin/login')}
            className="text-xs text-gray-300 hover:text-gray-500 flex items-center justify-center gap-1 mx-auto pb-4"
          >
            <Lock size={10} /> Admin Login
          </button>
        </footer>
      </main>

      {/* Floating Favorites Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowFavorites(true)}
          className="bg-red-500 text-white p-4 rounded-full shadow-lg hover:bg-red-600 transition-transform active:scale-95 flex items-center justify-center relative"
        >
          <Heart size={24} fill="currentColor" />
          {favorites.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-white text-red-600 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border border-red-100">
              {favorites.length}
            </span>
          )}
        </button>
      </div>

      {/* Favorites Modal */}
      <AnimatePresence>
        {showFavorites && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowFavorites(false)} className="absolute inset-0 bg-black/60"
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`bg-white w-full max-w-lg h-[80vh] rounded-t-2xl shadow-2xl flex flex-col z-10 ${isRTL ? 'rtl' : 'ltr'}`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <div className="p-4 border-b flex justify-between items-center bg-white rounded-t-2xl">
                <h3 className="font-bold text-lg font-serif flex items-center gap-2">
                  <Heart className="fill-red-500 text-red-500" size={20} />
                  {lang === 'en' ? "Your Favorites" : "المفضلة"}
                </h3>
                <button onClick={() => setShowFavorites(false)} className="p-1 hover:bg-gray-100 rounded-full">
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {items.filter(i => favorites.includes(i.id)).map(item => (
                  <div key={item.id} onClick={() => { setShowFavorites(false); setSelectedItem(item); }} className="flex gap-3 items-center bg-white p-2 rounded-xl border border-gray-100 shadow-sm cursor-pointer">
                    <img src={item.image} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-gray-900">{getLocalized(item.name)}</h4>
                      <span className="text-emerald-700 font-bold text-sm">{settings.currency}{item.price}</span>
                    </div>
                    <button
                      onClick={(e) => toggleFavorite(item.id, e)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                {favorites.length === 0 && (
                  <div className="text-center text-gray-400 py-10">
                    <Heart size={48} className="mx-auto mb-2 text-gray-200" />
                    <p>{lang === 'en' ? "No favorites yet" : "لا توجد عناصر مفضلة"}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <ItemDetailModal
            item={selectedItem}
            isOpen={!!selectedItem}
            onClose={() => setSelectedItem(null)}
            lang={lang}
            currency={settings.currency}
            getLocalized={getLocalized}
            onAddReview={handleAddReview}
            isRTL={isRTL}
            isFavorite={favorites.includes(selectedItem.id)}
            onToggleFavorite={() => toggleFavorite(selectedItem.id)}
          />
        )}
      </AnimatePresence>

      {/* Offer Detail Modal */}
      <AnimatePresence>
        {selectedOffer && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedOffer(null)} className="absolute inset-0 bg-black/70"
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              className={`bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl ${isRTL ? 'rtl' : 'ltr'}`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <div className="relative h-64 bg-gray-100">
                <img src={selectedOffer.image} className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedOffer(null)}
                  className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} bg-white/90 p-2 rounded-full shadow-lg`}
                >
                  <X size={20} />
                </button>
                <span className={`absolute bottom-4 ${isRTL ? 'right-4' : 'left-4'} bg-orange-500 text-white font-bold px-3 py-1 rounded-full text-sm`}>
                  {selectedOffer.tag}
                </span>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-serif font-bold mb-2">{getLocalized(selectedOffer.title)}</h2>
                <div className="flex gap-3 items-baseline mb-4">
                  <span className="text-2xl font-bold text-emerald-600">{settings.currency}{selectedOffer.price}</span>
                  {selectedOffer.originalPrice > selectedOffer.price && (
                    <span className="text-gray-400 line-through text-lg">{settings.currency}{selectedOffer.originalPrice}</span>
                  )}
                </div>
                <p className="text-gray-600 leading-relaxed">{getLocalized(selectedOffer.description)}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Combo Detail Modal */}
      <AnimatePresence>
        {selectedCombo && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedCombo(null)} className="absolute inset-0 bg-black/70"
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              className={`bg-white w-full max-w-lg h-[80vh] flex flex-col rounded-t-2xl sm:rounded-2xl shadow-2xl ${isRTL ? 'rtl' : 'ltr'}`}
              dir={isRTL ? 'rtl' : 'ltr'}
            >
              <div className="relative h-56 bg-gray-100 flex-shrink-0">
                <img src={selectedCombo.image} className="w-full h-full object-cover" />
                <div className="absolute top-0 left-0 w-full p-4 flex justify-between">
                  <button onClick={() => setSelectedCombo(null)} className="bg-white/90 p-2 rounded-full shadow-lg">
                    <X size={20} />
                  </button>
                </div>
                <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <h2 className="text-white text-2xl font-serif font-bold">{getLocalized(selectedCombo.name)}</h2>
                  <span className="text-emerald-400 font-bold text-xl">{settings.currency}{selectedCombo.price}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Package size={18} /> {lang === 'en' ? "Includes" : "يشمل"}
                </h3>
                <div className="space-y-3">
                  {items.filter(i => selectedCombo.itemsIncluded.includes(i.id)).map(item => (
                    <div key={item.id} className="flex gap-3 items-center bg-gray-50 p-2 rounded-lg border border-gray-100">
                      <img src={item.image} className="w-12 h-12 rounded object-cover bg-gray-200" />
                      <div className="flex-1">
                        <p className="font-bold text-sm text-gray-800">{getLocalized(item.name)}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{getLocalized(item.description)}</p>
                      </div>
                      <Check size={16} className="text-emerald-600" />
                    </div>
                  ))}
                  {selectedCombo.itemsIncluded.length === 0 && <p className="text-gray-400 italic">No items listed.</p>}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

// Sub-component for item details
const ItemDetailModal = ({ item, isOpen, onClose, lang, currency, getLocalized, onAddReview, isRTL, isFavorite, onToggleFavorite }: any) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      {/* Backdrop without blur - explicitly no backdrop-filter */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Content Container - Scrollable including image */}
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`bg-white w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-y-auto ${isRTL ? 'rtl' : 'ltr'}`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* Image Header */}
        <div className="relative h-64 w-full bg-gray-100">
          <img src={item.image} className="w-full h-full object-cover" alt={getLocalized(item.name)} />

          {/* Absolute Controls Overlay - Fixed on top of image (absolute relative to image container) */}
          <div className="absolute top-0 left-0 w-full px-4 pt-4 pb-12 bg-gradient-to-b from-black/50 to-transparent flex justify-between items-center z-10 pointer-events-none">
            <button onClick={onClose} className="pointer-events-auto bg-white/90 p-2 rounded-full shadow-lg text-gray-800 transition-transform active:scale-90 hover:bg-white">
              <ArrowRight size={20} className={isRTL ? '' : 'rotate-180'} />
            </button>
            <button onClick={onToggleFavorite} className="pointer-events-auto bg-white/90 p-2 rounded-full shadow-lg text-gray-800 transition-transform active:scale-90 hover:bg-white">
              <Heart size={20} className={isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-2xl font-serif font-bold text-gray-900">{getLocalized(item.name)}</h2>
            <span className="text-xl font-bold text-emerald-600">{currency}{item.price}</span>
          </div>

          <div className="flex gap-2 mb-4">
            {item.isSpicy && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full flex items-center gap-1"><Flame size={12} /> Spicy</span>}
            {item.isVegetarian && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center gap-1"><Leaf size={12} /> Veg</span>}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{getLocalized(item.description)}</p>

          <div className="space-y-4 mb-8">
            {item.authenticNotes && (item.authenticNotes.en || item.authenticNotes.ar) && (
              <div className="bg-gray-50 p-4 rounded-xl">
                <h3 className="font-bold text-sm text-gray-900 mb-2">{lang === 'en' ? "Authentic Notes" : "ملاحظات الشيف"}</h3>
                <p className="text-sm text-gray-600 italic">"{getLocalized(item.authenticNotes)}"</p>
              </div>
            )}

            {item.ingredients && (item.ingredients.en || item.ingredients.ar) && (
              <div>
                <h3 className="font-bold text-sm text-gray-900 mb-1">{lang === 'en' ? "Ingredients" : "المكونات"}</h3>
                <p className="text-sm text-gray-500">{getLocalized(item.ingredients)}</p>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="border-t pt-6 pb-10">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Star className="fill-yellow-400 text-yellow-400" size={20} />
              {lang === 'en' ? "Reviews" : "التقييمات"} ({item.reviews.length})
            </h3>

            <div className="space-y-3 mb-6">
              {item.reviews.slice(0, 3).map((r: Review) => (
                <div key={r.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold">{r.customerName}</span>
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => <Star key={i} size={10} fill={i < r.rating ? "currentColor" : "none"} />)}
                    </div>
                  </div>
                  <p className="text-gray-600">{r.comment}</p>
                </div>
              ))}
            </div>

            {/* Add Review Form */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <h4 className="font-bold text-sm mb-3">{lang === 'en' ? "Write a Review" : "أكتب تقييمك"}</h4>
              <input
                className="w-full mb-2 p-2 text-sm border rounded"
                placeholder={lang === 'en' ? "Your Name" : "اسمك"}
                value={name} onChange={e => setName(e.target.value)}
              />
              <textarea
                className="w-full mb-2 p-2 text-sm border rounded"
                placeholder={lang === 'en' ? "How was the taste?" : "كيف كان الطعم؟"}
                value={comment} onChange={e => setComment(e.target.value)}
              />
              <div className="flex justify-between items-center">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button key={v} onClick={() => setRating(v)} className={`${v <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                      <Star size={20} fill="currentColor" />
                    </button>
                  ))}
                </div>
                <Button size="sm" onClick={() => {
                  if (name && comment) {
                    onAddReview(item.id, rating, comment, name);
                    setName(''); setComment('');
                  }
                }}>{lang === 'en' ? "Submit" : "إرسال"}</Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
