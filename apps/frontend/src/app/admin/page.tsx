'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, Category, MenuItem } from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';
import ImageUploader from '../../components/ImageUploader';
import { 
  Plus, Edit, Trash2, Search, Filter, Loader2, 
  X, Check, Flame, AlertCircle, ShoppingBag, Eye 
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  
  // App states
  const [authorized, setAuthorized] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [activeTab, setActiveTab] = useState<'menu' | 'categories'>('menu');
  
  // Data states
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'item' | 'category'; id: string; name: string } | null>(null);

  // Form states - Menu Item
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    imageUrl: null as string | null,
    available: true,
  });
  const [itemFormError, setItemFormError] = useState<string | null>(null);
  const [itemFormSubmitting, setItemFormSubmitting] = useState(false);

  // Form states - Category
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryFormError, setCategoryFormError] = useState<string | null>(null);
  const [categoryFormSubmitting, setCategoryFormSubmitting] = useState(false);

  // Verify Admin Session on load
  useEffect(() => {
    const token = localStorage.getItem('bbq_admin_token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    api.verifySession()
      .then((user) => {
        setAuthorized(true);
        setUserEmail(user.email);
        loadDashboardData();
      })
      .catch(() => {
        localStorage.removeItem('bbq_admin_token');
        router.push('/admin/login');
      });
  }, [router]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [catsRes, itemsRes] = await Promise.all([
        api.getCategories(),
        api.getMenuItems(),
      ]);
      setCategories(catsRes);
      setMenuItems(itemsRes);
      
      // Auto-select first category in form if available
      if (catsRes.length > 0 && !itemForm.categoryId) {
        setItemForm(prev => ({ ...prev, categoryId: catsRes[0].id }));
      }
    } catch (err: any) {
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle availability status of a menu item instantly
  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      // Optimistic UI update
      setMenuItems(prev =>
        prev.map(i => i.id === item.id ? { ...i, available: !i.available } : i)
      );
      
      await api.updateMenuItem(item.id, { available: !item.available });
    } catch (err) {
      // Revert if API fails
      setMenuItems(prev =>
        prev.map(i => i.id === item.id ? { ...i, available: item.available } : i)
      );
      alert('Failed to update availability status.');
    }
  };

  // Menu Item Modal Action (Open for Add/Edit)
  const openItemModal = (item: MenuItem | null = null) => {
    setEditingItem(item);
    setItemFormError(null);
    if (item) {
      setItemForm({
        name: item.name,
        description: item.description,
        price: parseFloat(item.price).toFixed(2),
        categoryId: item.categoryId,
        imageUrl: item.imageUrl,
        available: item.available,
      });
    } else {
      setItemForm({
        name: '',
        description: '',
        price: '',
        categoryId: categories.length > 0 ? categories[0].id : '',
        imageUrl: null,
        available: true,
      });
    }
    setIsItemModalOpen(true);
  };

  // Save/Update Menu Item
  const handleItemFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setItemFormError(null);

    // Form validations
    if (!itemForm.name || !itemForm.description || !itemForm.price || !itemForm.categoryId) {
      setItemFormError('Please fill in all required fields.');
      return;
    }

    if (isNaN(Number(itemForm.price)) || Number(itemForm.price) <= 0) {
      setItemFormError('Price must be a valid positive number.');
      return;
    }

    setItemFormSubmitting(true);
    try {
      if (editingItem) {
        // Update existing item
        await api.updateMenuItem(editingItem.id, itemForm);
      } else {
        // Create new item
        await api.createMenuItem(itemForm);
      }
      setIsItemModalOpen(false);
      loadDashboardData();
    } catch (err: any) {
      setItemFormError(err.message || 'Failed to save menu item.');
    } finally {
      setItemFormSubmitting(false);
    }
  };

  // Category Modal Action (Open for Add/Edit)
  const openCategoryModal = (cat: Category | null = null) => {
    setEditingCategory(cat);
    setCategoryFormError(null);
    setCategoryName(cat ? cat.name : '');
    setIsCategoryModalOpen(true);
  };

  // Save/Update Category
  const handleCategoryFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryFormError(null);

    if (!categoryName.trim()) {
      setCategoryFormError('Category name is required.');
      return;
    }

    setCategoryFormSubmitting(true);
    try {
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, categoryName.trim());
      } else {
        await api.createCategory(categoryName.trim());
      }
      setIsCategoryModalOpen(false);
      loadDashboardData();
    } catch (err: any) {
      setCategoryFormError(err.message || 'Failed to save category.');
    } finally {
      setCategoryFormSubmitting(false);
    }
  };

  // Delete confirmations
  const triggerDeleteConfirm = (type: 'item' | 'category', id: string, name: string) => {
    setDeleteConfirm({ type, id, name });
  };

  const executeDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'item') {
        await api.deleteMenuItem(deleteConfirm.id);
      } else {
        await api.deleteCategory(deleteConfirm.id);
      }
      setDeleteConfirm(null);
      loadDashboardData();
    } catch (err: any) {
      alert(`Error deleting item: ${err.message || 'Failed to execute deletion'}`);
    }
  };

  // Filters logic
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategoryFilter ? item.categoryId === selectedCategoryFilter : true;
    const matchesSearch = searchQuery
      ? item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  if (!authorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-zinc-400">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
        <p className="mt-4 text-sm font-semibold">Authenticating admin portal...</p>
      </div>
    );
  }

  return (
    <main className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden select-none">
      {/* Sidebar Layout component */}
      <AdminSidebar
        userEmail={userEmail}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Dashboard Panel */}
      <section className="flex-1 flex flex-col overflow-y-auto">
        {/* Upper Action Bar */}
        <header className="flex h-20 items-center justify-between border-b border-zinc-900 bg-zinc-950/40 px-8 shrink-0">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white uppercase">
              {activeTab === 'menu' ? 'Menu Management' : 'Category Configuration'}
            </h1>
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider -mt-0.5">
              Control and publish street BBQ content
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => activeTab === 'menu' ? openItemModal() : openCategoryModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-600/10 hover:bg-orange-500 active:scale-[0.98] transition-all"
            >
              <Plus className="h-4.5 w-4.5" />
              {activeTab === 'menu' ? 'Add BBQ Item' : 'New Category'}
            </button>
          </div>
        </header>

        {/* Loading and General Errors */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            <span className="mt-2 text-xs font-semibold">Fetching records from server...</span>
          </div>
        ) : error ? (
          <div className="flex-1 p-8">
            <div className="rounded-2xl border border-red-500/10 bg-red-500/5 p-6 text-center max-w-md mx-auto mt-12">
              <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-red-400">{error}</p>
              <button
                onClick={loadDashboardData}
                className="mt-4 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2 text-xs font-bold text-zinc-300 hover:text-white"
              >
                Retry Loading
              </button>
            </div>
          </div>
        ) : (
          /* Dynamic Dashboard Tabs */
          <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === 'menu' ? (
              /* ================= MENU ITEMS TAB ================= */
              <div className="space-y-6">
                {/* Search and category filters */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/20 border border-zinc-900 rounded-2xl p-4">
                  {/* Search box */}
                  <div className="relative w-full sm:max-w-xs">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Search className="h-4 w-4 text-zinc-600" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 py-2 pl-9 pr-4 text-xs text-zinc-200 placeholder-zinc-600 outline-none focus:border-orange-500/50"
                    />
                  </div>

                  {/* Category select filter */}
                  <div className="relative w-full sm:max-w-xs flex items-center gap-2">
                    <Filter className="h-4 w-4 text-zinc-600 shrink-0" />
                    <select
                      value={selectedCategoryFilter}
                      onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs text-zinc-400 outline-none focus:border-orange-500/50"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Items Table / List */}
                {filteredItems.length === 0 ? (
                  <div className="text-center py-16 bg-zinc-900/10 border border-zinc-900 rounded-2xl">
                    <ShoppingBag className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
                    <p className="text-zinc-500 text-xs font-semibold">No BBQ items found.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden border border-zinc-900 rounded-2xl bg-zinc-900/10">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-900 bg-zinc-900/20 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                          <th className="py-4.5 px-6">Food Details</th>
                          <th className="py-4.5 px-6">Category</th>
                          <th className="py-4.5 px-6">Price</th>
                          <th className="py-4.5 px-6 text-center">Availability Status</th>
                          <th className="py-4.5 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900">
                        {filteredItems.map((item) => {
                          const itemImageUrl = item.imageUrl ? `${api.baseUrl}${item.imageUrl}` : null;
                          return (
                            <tr key={item.id} className="text-xs group hover:bg-zinc-900/10">
                              {/* Name, image and description */}
                              <td className="py-4 px-6 flex items-center gap-4.5 max-w-sm">
                                <div className="h-12 w-16 overflow-hidden rounded-lg bg-zinc-950 border border-zinc-850 shrink-0">
                                  {itemImageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={itemImageUrl}
                                      alt={item.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-700">
                                      <Flame className="h-5 w-5" />
                                    </div>
                                  )}
                                </div>
                                <div className="truncate">
                                  <p className="font-extrabold text-zinc-200 text-sm group-hover:text-orange-400 transition-colors truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-zinc-500 font-medium truncate mt-0.5 max-w-xs">
                                    {item.description}
                                  </p>
                                </div>
                              </td>

                              {/* Category Name */}
                              <td className="py-4 px-6 font-semibold text-zinc-400">
                                {item.category?.name || 'N/A'}
                              </td>

                              {/* Pricing */}
                              <td className="py-4 px-6 font-extrabold text-orange-500 text-sm">
                                RM {parseFloat(item.price).toFixed(2)}
                              </td>

                              {/* Live Availability Toggle Switch */}
                              <td className="py-4 px-6 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleAvailability(item)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                                    item.available
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${item.available ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                                  {item.available ? 'Available' : 'Sold Out'}
                                </button>
                              </td>

                              {/* Table row actions */}
                              <td className="py-4 px-6 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    onClick={() => openItemModal(item)}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-orange-500 hover:border-orange-500/30 transition-all"
                                    title="Edit Item"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => triggerDeleteConfirm('item', item.id, item.name)}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-red-500 hover:border-red-500/30 transition-all"
                                    title="Delete Item"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* ================= CATEGORIES TAB ================= */
              <div className="space-y-6">
                {categories.length === 0 ? (
                  <div className="text-center py-16 bg-zinc-900/10 border border-zinc-900 rounded-2xl">
                    <p className="text-zinc-500 text-xs font-semibold">No categories configured.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories.map((cat) => (
                      <div 
                        key={cat.id} 
                        className="rounded-2xl border border-zinc-900 bg-zinc-900/20 p-5 flex items-center justify-between group hover:border-orange-500/20 transition-all duration-200"
                      >
                        <div>
                          <h3 className="font-extrabold text-zinc-200 text-sm group-hover:text-orange-400 transition-colors uppercase tracking-wider">
                            {cat.name}
                          </h3>
                          <p className="text-[10px] font-bold text-zinc-500 mt-1 uppercase tracking-widest">
                            {cat._count?.menuItems || 0} items listed
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => openCategoryModal(cat)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-850 bg-zinc-900/50 text-zinc-400 hover:text-orange-500 hover:border-orange-500/30 transition-colors"
                            title="Rename"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => triggerDeleteConfirm('category', cat.id, cat.name)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-850 bg-zinc-900/50 text-zinc-400 hover:text-red-500 hover:border-red-500/30 transition-colors"
                            title="Delete Category"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ================= MODAL: ADD/EDIT MENU ITEM ================= */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl rounded-2xl border border-zinc-900 bg-zinc-950 p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsItemModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-extrabold text-white uppercase tracking-wider mb-6">
              {editingItem ? '✏️ Edit Menu Item' : '🔥 Add Street BBQ Item'}
            </h3>

            {itemFormError && (
              <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs font-medium text-red-400">
                {itemFormError}
              </div>
            )}

            <form onSubmit={handleItemFormSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Item Name <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.name}
                    onChange={(e) => setItemForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Honey Glazed Skewer"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 outline-none focus:border-orange-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Price (RM) <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.price}
                    onChange={(e) => setItemForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="e.g. 12.50"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Category <span className="text-orange-500">*</span>
                </label>
                <select
                  required
                  value={itemForm.categoryId}
                  onChange={(e) => setItemForm(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-400 outline-none focus:border-orange-500/50"
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Description <span className="text-orange-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={itemForm.description}
                  onChange={(e) => setItemForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe details like spicy honey marinade, skewers quantity, or dynamic preparation options..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 outline-none focus:border-orange-500/50 resize-none leading-relaxed"
                />
              </div>

              {/* Upload image preview selector component */}
              <ImageUploader
                value={itemForm.imageUrl}
                onChange={(url) => setItemForm(prev => ({ ...prev, imageUrl: url }))}
              />

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="available"
                  checked={itemForm.available}
                  onChange={(e) => setItemForm(prev => ({ ...prev, available: e.target.checked }))}
                  className="h-4 w-4 rounded border-zinc-800 bg-zinc-900 text-orange-600 focus:ring-orange-500/30"
                />
                <label htmlFor="available" className="text-xs font-bold text-zinc-300 select-none">
                  Publish as Available (Instantly shows on customer menu)
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-zinc-900 pt-5 mt-6">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={itemFormSubmitting}
                  className="rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-600/10 hover:bg-orange-500 inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {itemFormSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving changes...
                    </>
                  ) : (
                    'Publish BBQ Item'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD/EDIT CATEGORY ================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-900 bg-zinc-950 p-6 shadow-2xl relative">
            <button
              onClick={() => setIsCategoryModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-extrabold text-white uppercase tracking-wider mb-5">
              {editingCategory ? '✏️ Rename Category' : '🔥 Create Category'}
            </h3>

            {categoryFormError && (
              <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs font-medium text-red-400">
                {categoryFormError}
              </div>
            )}

            <form onSubmit={handleCategoryFormSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Pork, Chicken, Sides..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 outline-none focus:border-orange-500/50"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-zinc-900 pt-5 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={categoryFormSubmitting}
                  className="rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-600/10 hover:bg-orange-500 inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {categoryFormSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Category'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-900 bg-zinc-950 p-6 shadow-2xl relative text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 border border-red-500/20 text-red-500 mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              Are you absolutely sure?
            </h3>
            
            <p className="text-xs text-zinc-400 leading-relaxed mb-6">
              You are about to delete <span className="font-extrabold text-zinc-200">"{deleteConfirm.name}"</span>. 
              {deleteConfirm.type === 'category' 
                ? ' This action will automatically delete ALL menu items associated with this category. This cannot be undone.'
                : ' This action will permanently remove it from the menu.'
              }
            </p>

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-zinc-400 hover:text-white"
              >
                No, Keep it
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="rounded-xl bg-red-600 hover:bg-red-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-600/10"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
