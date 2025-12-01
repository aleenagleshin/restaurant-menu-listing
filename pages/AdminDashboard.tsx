
import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { MenuItem, Category, Offer, Combo, RestaurantSettings } from '../types';
import { Button, Input, Card, Modal } from '../components/SharedComponents';
import { Plus, Trash2, Edit, Save, Settings, QrCode, Utensils, Tag, LayoutGrid, LogOut, Package, DollarSign, Globe } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const AdminDashboard = ({ onLogout }: { onLogout: () => void }) => {
  const [activeTab, setActiveTab] = useState<'items' | 'categories' | 'offers' | 'combos' | 'settings' | 'qr'>('items');
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings>(StorageService.getSettings());

  // Modal States
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isComboModalOpen, setIsComboModalOpen] = useState(false);

  // Editing States
  const [editingItem, setEditingItem] = useState<Partial<MenuItem>>({});
  const [editingCategory, setEditingCategory] = useState<Partial<Category>>({});
  const [editingOffer, setEditingOffer] = useState<Partial<Offer>>({});
  const [editingCombo, setEditingCombo] = useState<Partial<Combo>>({});

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setItems(StorageService.getItems());
    setCategories(StorageService.getCategories());
    setOffers(StorageService.getOffers());
    setCombos(StorageService.getCombos());
    setSettings(StorageService.getSettings());
  };

  // --- HANDLERS ---

  // Items
  const handleSaveItem = () => {
    const newItem: MenuItem = {
      id: editingItem.id || Date.now().toString(),
      name: editingItem.name || { en: '', ar: '' },
      description: editingItem.description || { en: '', ar: '' },
      ingredients: editingItem.ingredients || { en: '', ar: '' },
      authenticNotes: editingItem.authenticNotes || { en: '', ar: '' },
      price: Number(editingItem.price) || 0,
      image: editingItem.image || 'https://picsum.photos/200',
      categoryId: editingItem.categoryId || categories[0]?.id || '',
      isAvailable: editingItem.isAvailable ?? true,
      isPopular: editingItem.isPopular ?? false,
      isNew: editingItem.isNew ?? false,
      isVegetarian: editingItem.isVegetarian ?? false,
      isSpicy: editingItem.isSpicy ?? false,
      tags: [],
      reviews: editingItem.reviews || [],
      createdAt: editingItem.createdAt || Date.now()
    };
    const updated = editingItem.id ? items.map(i => i.id === newItem.id ? newItem : i) : [...items, newItem];
    StorageService.saveItems(updated);
    setItems(updated);
    setIsItemModalOpen(false);
    setEditingItem({});
  };
  const handleDeleteItem = (id: string) => {
    if (confirm('Delete this item?')) {
      const updated = items.filter(i => i.id !== id);
      StorageService.saveItems(updated);
      setItems(updated);
    }
  };

  // Categories
  const handleSaveCategory = () => {
    const newCat: Category = {
      id: editingCategory.id || Date.now().toString(),
      name: editingCategory.name || { en: '', ar: '' },
      createdAt: editingCategory.createdAt || Date.now()
    };
    const updated = editingCategory.id ? categories.map(c => c.id === newCat.id ? newCat : c) : [...categories, newCat];
    StorageService.saveCategories(updated);
    setCategories(updated);
    setIsCategoryModalOpen(false);
    setEditingCategory({});
  };
  const handleDeleteCategory = (id: string) => {
    if (confirm('Delete this category?')) {
      const updated = categories.filter(c => c.id !== id);
      StorageService.saveCategories(updated);
      setCategories(updated);
    }
  };

  // Offers
  const handleSaveOffer = () => {
    const newOffer: Offer = {
      id: editingOffer.id || Date.now().toString(),
      title: editingOffer.title || { en: '', ar: '' },
      description: editingOffer.description || { en: '', ar: '' },
      price: Number(editingOffer.price) || 0,
      originalPrice: Number(editingOffer.originalPrice) || 0,
      image: editingOffer.image || 'https://picsum.photos/400/200',
      tag: editingOffer.tag || 'Today',
      createdAt: editingOffer.createdAt || Date.now()
    };
    const updated = editingOffer.id ? offers.map(o => o.id === newOffer.id ? newOffer : o) : [...offers, newOffer];
    StorageService.saveOffers(updated);
    setOffers(updated);
    setIsOfferModalOpen(false);
    setEditingOffer({});
  };
  const handleDeleteOffer = (id: string) => {
    if (confirm('Delete this offer?')) {
      const updated = offers.filter(o => o.id !== id);
      StorageService.saveOffers(updated);
      setOffers(updated);
    }
  };

  // Combos
  const handleSaveCombo = () => {
    const newCombo: Combo = {
      id: editingCombo.id || Date.now().toString(),
      name: editingCombo.name || { en: '', ar: '' },
      itemsIncluded: editingCombo.itemsIncluded || [],
      price: Number(editingCombo.price) || 0,
      image: editingCombo.image || 'https://picsum.photos/400/300',
      createdAt: editingCombo.createdAt || Date.now()
    };
    const updated = editingCombo.id ? combos.map(c => c.id === newCombo.id ? newCombo : c) : [...combos, newCombo];
    StorageService.saveCombos(updated);
    setCombos(updated);
    setIsComboModalOpen(false);
    setEditingCombo({});
  };
  const handleDeleteCombo = (id: string) => {
    if (confirm('Delete this combo?')) {
      const updated = combos.filter(c => c.id !== id);
      StorageService.saveCombos(updated);
      setCombos(updated);
    }
  };

  // Settings Logic
  const handleCurrencyChange = (style: 'symbol' | 'text') => {
    let display = style === 'symbol'
      ? '/icons/dirham.png'   // <-- image path
      : 'AED';

    setSettings(prev => ({
      ...prev,
      currencyCode: 'AED',
      currencyStyle: style,
      currency: display
    }));
  };


  const handleSaveSettings = () => {
    StorageService.saveSettings(settings);
    alert('Settings Saved!');
  };

  return (
    <div className="flex flex-col h-screen md:flex-row bg-gray-100 font-sans">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white h-full">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold font-serif">GourmetQR</h1>
          <p className="text-xs text-slate-400 mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavBtn icon={<Utensils size={18} />} label="Menu Items" active={activeTab === 'items'} onClick={() => setActiveTab('items')} />
          <NavBtn icon={<LayoutGrid size={18} />} label="Categories" active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} />
          <NavBtn icon={<Tag size={18} />} label="Offers" active={activeTab === 'offers'} onClick={() => setActiveTab('offers')} />
          <NavBtn icon={<Package size={18} />} label="Combos" active={activeTab === 'combos'} onClick={() => setActiveTab('combos')} />
          <NavBtn icon={<Settings size={18} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          <NavBtn icon={<QrCode size={18} />} label="QR Generator" active={activeTab === 'qr'} onClick={() => setActiveTab('qr')} />
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={onLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 w-full px-4 py-2 transition-colors">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-6 p-4 md:p-6 bg-gray-50">

        {/* Mobile Header */}
        <div className="md:hidden flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold font-serif text-slate-800">GourmetQR</h1>
          <button onClick={onLogout} className="text-red-500"><LogOut size={20} /></button>
        </div>

        {/* ITEMS TAB */}
        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">Menu Items</h2>
              <Button onClick={() => { setEditingItem({}); setIsItemModalOpen(true); }} className="text-sm">
                <Plus size={16} className="inline mr-1" /> Add
              </Button>
            </div>

            <div className="grid gap-3">
              {items.map(item => (
                <div key={item.id} className="bg-white p-3 rounded-lg shadow-sm flex items-center gap-3">
                  <img src={item.image} className="w-14 h-14 rounded object-cover bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-sm truncate">{item.name.en}</h3>
                    <p className="text-xs text-gray-500">{settings.currency}{item.price} • {categories.find(c => c.id === item.categoryId)?.name.en || 'No Cat'}</p>
                    <div className="flex gap-1 mt-1">
                      {item.isPopular && <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1 rounded">Pop</span>}
                      {item.isAvailable ? <span className="text-[10px] text-green-600">Avail</span> : <span className="text-[10px] text-red-600">Unavail</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => { setEditingItem(item); setIsItemModalOpen(true); }} className="p-1.5 text-blue-600 bg-blue-50 rounded"><Edit size={16} /></button>
                    <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 text-red-600 bg-red-50 rounded"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">Categories</h2>
              <Button onClick={() => { setEditingCategory({}); setIsCategoryModalOpen(true); }} className="text-sm">
                <Plus size={16} className="inline mr-1" /> Add
              </Button>
            </div>
            <div className="grid gap-3">
              {categories.map(cat => (
                <div key={cat.id} className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-800">{cat.name.en}</h3>
                    <p className="text-sm text-gray-500">{cat.name.ar}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingCategory(cat); setIsCategoryModalOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit size={18} /></button>
                    <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS TAB */}
        {activeTab === 'offers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">Offers</h2>
              <Button onClick={() => { setEditingOffer({}); setIsOfferModalOpen(true); }} className="text-sm">
                <Plus size={16} className="inline mr-1" /> Add
              </Button>
            </div>
            <div className="grid gap-3">
              {offers.map(offer => (
                <div key={offer.id} className="bg-white p-3 rounded-lg shadow-sm flex items-center gap-3">
                  <img src={offer.image} className="w-14 h-14 rounded object-cover bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-sm truncate">{offer.title.en}</h3>
                    <p className="text-xs text-gray-500">{settings.currency}{offer.price} <span className="line-through text-gray-300">{settings.currency}{offer.originalPrice}</span></p>
                    <span className="text-[10px] bg-orange-100 text-orange-700 px-1 rounded">{offer.tag}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => { setEditingOffer(offer); setIsOfferModalOpen(true); }} className="p-1.5 text-blue-600 bg-blue-50 rounded"><Edit size={16} /></button>
                    <button onClick={() => handleDeleteOffer(offer.id)} className="p-1.5 text-red-600 bg-red-50 rounded"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COMBOS TAB */}
        {activeTab === 'combos' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800">Combos</h2>
              <Button onClick={() => { setEditingCombo({}); setIsComboModalOpen(true); }} className="text-sm">
                <Plus size={16} className="inline mr-1" /> Add
              </Button>
            </div>
            <div className="grid gap-3">
              {combos.map(combo => (
                <div key={combo.id} className="bg-white p-3 rounded-lg shadow-sm flex items-center gap-3">
                  <img src={combo.image} className="w-14 h-14 rounded object-cover bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-sm truncate">{combo.name.en}</h3>
                    <p className="text-xs text-gray-500">{settings.currency}{combo.price}</p>
                    <p className="text-[10px] text-gray-400">{combo.itemsIncluded.length} items</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => { setEditingCombo(combo); setIsComboModalOpen(true); }} className="p-1.5 text-blue-600 bg-blue-50 rounded"><Edit size={16} /></button>
                    <button onClick={() => handleDeleteCombo(combo.id)} className="p-1.5 text-red-600 bg-red-50 rounded"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Settings</h2>

            <Input label="Restaurant Name (EN)" value={settings.name.en} onChange={(e: any) => setSettings({ ...settings, name: { ...settings.name, en: e.target.value } })} />
            <Input label="Restaurant Name (AR)" value={settings.name.ar} onChange={(e: any) => setSettings({ ...settings, name: { ...settings.name, ar: e.target.value } })} />

            {/* Currency Settings */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
              <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <DollarSign size={16} /> Currency Configuration
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Currency Base</label>
                  <div className="flex gap-2">
                    <button
                      disabled
                      className="flex-1 py-2 text-sm rounded-lg border font-medium bg-emerald-600 text-white border-emerald-600 shadow-sm cursor-not-allowed"
                    >
                      AED (Dirham)
                    </button>
                  </div>
                </div>

                {/* Display Style */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Display Style</label>
                  <div className="flex gap-2">

                    {/* Text Option */}
                    <button
                      onClick={() => handleCurrencyChange('text')}
                      className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-all 
          ${settings.currencyStyle === 'text'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                      Text (AED)
                    </button>

                    {/* Image Option */}
                    <button
                      onClick={() => handleCurrencyChange('symbol')}
                      className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-all 
          ${settings.currencyStyle === 'symbol'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex justify-center items-center gap-1">
                        <img src="/icons/dirham.png" alt="AED" className="w-4 h-4" />
                        Icon
                      </div>
                    </button>

                  </div>
                </div>

              </div>

              <div className="mt-4 p-3 bg-white rounded border border-gray-200 text-center">
                <span className="text-xs text-gray-500 uppercase tracking-wider">Preview</span>
                <div className="font-bold text-gray-900 text-xl mt-1 flex items-center justify-center gap-1">
                  {settings.currencyStyle === 'icon' ? (
                    <img src={settings.currency} alt="Dirham" className="w-5 h-5 inline-block" />
                  ) : (
                    <span>{settings.currency}</span>
                  )}
                  120.50
                </div>
              </div>


            </div>

            {/* Default Language Setting */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Globe size={16} /> Default Language
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setSettings({ ...settings, defaultLanguage: 'en' })}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${settings.defaultLanguage === 'en' ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  English
                </button>
                <button
                  onClick={() => setSettings({ ...settings, defaultLanguage: 'ar' })}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${settings.defaultLanguage === 'ar' ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  العربية (Arabic)
                </button>
              </div>
            </div>

            <Input label="Logo URL" value={settings.logo} onChange={(e: any) => setSettings({ ...settings, logo: e.target.value })} />
            <div className="mb-4">
              {settings.logo && <img src={settings.logo} alt="Preview" className="h-16 w-16 object-contain border rounded" />}
            </div>

            <Button onClick={handleSaveSettings} className="w-full md:w-auto"><Save size={18} className="inline mr-2" /> Save Changes</Button>
          </div>
        )}

        {/* QR GENERATOR TAB */}
        {activeTab === 'qr' && (
          <div className="max-w-xl bg-white p-6 rounded-xl shadow-sm text-center mx-auto">
            <h2 className="text-2xl font-bold mb-4">QR Code</h2>
            <p className="text-gray-500 mb-6">Scan to view the menu.</p>

            <div className="bg-white p-4 border rounded-xl inline-block shadow-lg mb-6">
              <QRCodeSVG value={window.location.href.split('#')[0] + '#/menu/default/1'} size={256} level="H" includeMargin />
            </div>

            <div className="mt-6">
              <Button onClick={() => window.print()} variant="outline">Print QR</Button>
            </div>
          </div>
        )}

      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-between px-6 py-2 z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] text-xs">
        <MobileNavBtn icon={<Utensils size={20} />} label="Items" active={activeTab === 'items'} onClick={() => setActiveTab('items')} />
        <MobileNavBtn icon={<LayoutGrid size={20} />} label="Cats" active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} />
        <MobileNavBtn icon={<Tag size={20} />} label="Offers" active={activeTab === 'offers'} onClick={() => setActiveTab('offers')} />
        <MobileNavBtn icon={<Package size={20} />} label="Combo" active={activeTab === 'combos'} onClick={() => setActiveTab('combos')} />
        <MobileNavBtn icon={<Settings size={20} />} label="Setts" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </nav>

      {/* --- MODALS --- */}

      {/* Item Modal */}
      <Modal isOpen={isItemModalOpen} onClose={() => setIsItemModalOpen(false)} title={editingItem.id ? "Edit Item" : "New Item"}>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Name (EN)" value={editingItem.name?.en || ''} onChange={(e: any) => setEditingItem({ ...editingItem, name: { ...editingItem.name!, en: e.target.value } })} />
          <Input label="Name (AR)" value={editingItem.name?.ar || ''} dir="rtl" onChange={(e: any) => setEditingItem({ ...editingItem, name: { ...editingItem.name!, ar: e.target.value } })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><Input label="Description (EN)" value={editingItem.description?.en || ''} onChange={(e: any) => setEditingItem({ ...editingItem, description: { ...editingItem.description!, en: e.target.value } })} /></div>
          <div className="col-span-2"><Input label="Description (AR)" value={editingItem.description?.ar || ''} dir="rtl" onChange={(e: any) => setEditingItem({ ...editingItem, description: { ...editingItem.description!, ar: e.target.value } })} /></div>
        </div>

        {/* New Fields: Ingredients & Authentic Notes */}
        <div className="mt-4 border-t pt-4">
          <h4 className="text-sm font-bold text-gray-700 mb-2">Details (Displayed under image)</h4>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Ingredients (EN)" value={editingItem.ingredients?.en || ''} onChange={(e: any) => setEditingItem({ ...editingItem, ingredients: { ...editingItem.ingredients!, en: e.target.value } })} />
            <Input label="Ingredients (AR)" value={editingItem.ingredients?.ar || ''} dir="rtl" onChange={(e: any) => setEditingItem({ ...editingItem, ingredients: { ...editingItem.ingredients!, ar: e.target.value } })} />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <Input label="Chef's/Authentic Notes (EN)" value={editingItem.authenticNotes?.en || ''} onChange={(e: any) => setEditingItem({ ...editingItem, authenticNotes: { ...editingItem.authenticNotes!, en: e.target.value } })} />
            <Input label="Chef's/Authentic Notes (AR)" value={editingItem.authenticNotes?.ar || ''} dir="rtl" onChange={(e: any) => setEditingItem({ ...editingItem, authenticNotes: { ...editingItem.authenticNotes!, ar: e.target.value } })} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
          <Input label="Price" type="number" value={editingItem.price || ''} onChange={(e: any) => setEditingItem({ ...editingItem, price: e.target.value })} />
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Category</label>
            <select className="w-full border p-2 rounded" value={editingItem.categoryId} onChange={(e) => setEditingItem({ ...editingItem, categoryId: e.target.value })}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name.en}</option>)}
            </select>
          </div>
        </div>

        <Input label="Image URL" value={editingItem.image || ''} onChange={(e: any) => setEditingItem({ ...editingItem, image: e.target.value })} />

        <div className="flex flex-wrap gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingItem.isAvailable} onChange={e => setEditingItem({ ...editingItem, isAvailable: e.target.checked })} /> Available</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingItem.isPopular} onChange={e => setEditingItem({ ...editingItem, isPopular: e.target.checked })} /> Popular</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingItem.isSpicy} onChange={e => setEditingItem({ ...editingItem, isSpicy: e.target.checked })} /> Spicy</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editingItem.isVegetarian} onChange={e => setEditingItem({ ...editingItem, isVegetarian: e.target.checked })} /> Vegetarian</label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setIsItemModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveItem}>Save Item</Button>
        </div>
      </Modal>

      {/* Category Modal */}
      <Modal isOpen={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} title={editingCategory.id ? "Edit Category" : "New Category"}>
        <Input label="Category Name (EN)" value={editingCategory.name?.en || ''} onChange={(e: any) => setEditingCategory({ ...editingCategory, name: { ...editingCategory.name!, en: e.target.value } })} />
        <Input label="Category Name (AR)" value={editingCategory.name?.ar || ''} dir="rtl" onChange={(e: any) => setEditingCategory({ ...editingCategory, name: { ...editingCategory.name!, ar: e.target.value } })} />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setIsCategoryModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveCategory}>Save</Button>
        </div>
      </Modal>

      {/* Offer Modal */}
      <Modal isOpen={isOfferModalOpen} onClose={() => setIsOfferModalOpen(false)} title={editingOffer.id ? "Edit Offer" : "New Offer"}>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Title (EN)" value={editingOffer.title?.en || ''} onChange={(e: any) => setEditingOffer({ ...editingOffer, title: { ...editingOffer.title!, en: e.target.value } })} />
          <Input label="Title (AR)" value={editingOffer.title?.ar || ''} dir="rtl" onChange={(e: any) => setEditingOffer({ ...editingOffer, title: { ...editingOffer.title!, ar: e.target.value } })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Price" type="number" value={editingOffer.price || ''} onChange={(e: any) => setEditingOffer({ ...editingOffer, price: e.target.value })} />
          <Input label="Original Price" type="number" value={editingOffer.originalPrice || ''} onChange={(e: any) => setEditingOffer({ ...editingOffer, originalPrice: e.target.value })} />
        </div>
        <Input label="Image URL" value={editingOffer.image || ''} onChange={(e: any) => setEditingOffer({ ...editingOffer, image: e.target.value })} />
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Tag</label>
          <select className="border p-2 rounded w-full" value={editingOffer.tag || 'Today'} onChange={(e: any) => setEditingOffer({ ...editingOffer, tag: e.target.value })}>
            <option value="Today">Today's Offer</option>
            <option value="Limited">Limited Time</option>
            <option value="Hot">Hot Deal</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Description (EN)" value={editingOffer.description?.en || ''} onChange={(e: any) => setEditingOffer({ ...editingOffer, description: { ...editingOffer.description!, en: e.target.value } })} />
          <Input label="Description (AR)" value={editingOffer.description?.ar || ''} dir="rtl" onChange={(e: any) => setEditingOffer({ ...editingOffer, description: { ...editingOffer.description!, ar: e.target.value } })} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setIsOfferModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveOffer}>Save Offer</Button>
        </div>
      </Modal>

      {/* Combo Modal */}
      <Modal isOpen={isComboModalOpen} onClose={() => setIsComboModalOpen(false)} title={editingCombo.id ? "Edit Combo" : "New Combo"}>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Name (EN)" value={editingCombo.name?.en || ''} onChange={(e: any) => setEditingCombo({ ...editingCombo, name: { ...editingCombo.name!, en: e.target.value } })} />
          <Input label="Name (AR)" value={editingCombo.name?.ar || ''} dir="rtl" onChange={(e: any) => setEditingCombo({ ...editingCombo, name: { ...editingCombo.name!, ar: e.target.value } })} />
        </div>
        <Input label="Price" type="number" value={editingCombo.price || ''} onChange={(e: any) => setEditingCombo({ ...editingCombo, price: e.target.value })} />
        <Input label="Image URL" value={editingCombo.image || ''} onChange={(e: any) => setEditingCombo({ ...editingCombo, image: e.target.value })} />

        <div className="mt-4">
          <label className="block text-sm font-medium mb-2">Included Items</label>
          <div className="max-h-40 overflow-y-auto border rounded p-2 bg-gray-50">
            {items.map(item => (
              <label key={item.id} className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded">
                <input
                  type="checkbox"
                  checked={editingCombo.itemsIncluded?.includes(item.id)}
                  onChange={(e) => {
                    const current = editingCombo.itemsIncluded || [];
                    if (e.target.checked) {
                      setEditingCombo({ ...editingCombo, itemsIncluded: [...current, item.id] });
                    } else {
                      setEditingCombo({ ...editingCombo, itemsIncluded: current.filter(id => id !== item.id) });
                    }
                  }}
                />
                <span className="text-sm">{item.name.en}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setIsComboModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveCombo}>Save Combo</Button>
        </div>
      </Modal>

    </div>
  );
};

const NavBtn = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const MobileNavBtn = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-colors ${active ? 'text-emerald-600' : 'text-gray-400'}`}
  >
    {React.cloneElement(icon, { size: 20 })}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);
