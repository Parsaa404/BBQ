'use client';

import React, { useEffect, useState } from 'react';
import { api, Category, MenuItem } from '../services/api';
import Navbar from '../components/Navbar';
import CategoryTabs from '../components/CategoryTabs';
import MenuCard from '../components/MenuCard';
import { Search, Flame, MapPin, Clock, RefreshCw } from 'lucide-react';

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search states
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [catsRes, itemsRes] = await Promise.all([
        api.getCategories(),
        api.getMenuItems(),
      ]);
      setCategories(catsRes);
      setMenuItems(itemsRes);
    } catch (err: any) {
      setError('Unable to load the menu. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter logic
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = activeCategoryId ? item.categoryId === activeCategoryId : true;
    const matchesSearch = searchQuery
      ? item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  // Group items by category for "All Items" view
  const getItemsByCategory = (catId: string) => {
    return filteredItems.filter((item) => item.categoryId === catId);
  };

  return (
    <main className="min-h-screen bg-zinc-950 pb-20 text-zinc-100 selection:bg-orange-500 selection:text-white">
      {/* Header Navbar */}
      <Navbar />

      {/* Hero BBQ Section */}
      <section className="relative overflow-hidden border-b border-zinc-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-950/20 via-zinc-950 to-zinc-950 py-12 md:py-16">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f23_1px,transparent_1px),linear-gradient(to_bottom,#1f1f23_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />
        
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 border border-orange-500/20 mb-4 animate-pulse">
            <Flame className="h-3.5 w-3.5 fill-orange-500/10" />
            Fresh Off The Charcoal
          </div>
          
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Grill Master <span className="text-orange-500">BBQ</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-zinc-400 md:text-base leading-relaxed">
            Savor premium cuts, marinated with local ingredients, slow-smoked and flame-grilled to sizzling perfection.
          </p>

          {/* Quick shop metadata */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs text-zinc-500 font-semibold">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-orange-500/60" />
              Chinatown Night Market, Lot 14
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500/60" />
              5:00 PM - 11:00 PM (Closed Tue)
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Category Tabs */}
      {!loading && !error && (
        <CategoryTabs
          categories={categories}
          activeCategoryId={activeCategoryId}
          onTabSelect={setActiveCategoryId}
        />
      )}

      {/* Search & Main Menu Section */}
      <section className="mx-auto max-w-7xl px-4 mt-8">
        {/* Search Input */}
        <div className="relative mx-auto max-w-md mb-8">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-zinc-500" />
          </div>
          <input
            type="text"
            placeholder="Search delicious BBQ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 py-2.5 pl-10 pr-4 text-sm text-zinc-200 placeholder-zinc-500 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all duration-200"
          />
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
                <div className="aspect-[4/3] w-full rounded-xl bg-zinc-800/50" />
                <div className="mt-4 flex items-center justify-between">
                  <div className="h-5 w-1/2 rounded bg-zinc-800/50" />
                  <div className="h-5 w-1/4 rounded bg-zinc-800/50" />
                </div>
                <div className="mt-2 h-4 w-3/4 rounded bg-zinc-800/30" />
                <div className="mt-1 h-4 w-1/2 rounded bg-zinc-800/30" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mx-auto max-w-md text-center py-12">
            <div className="rounded-2xl border border-red-500/10 bg-red-500/5 p-6">
              <p className="text-sm font-semibold text-red-400">{error}</p>
              <button
                onClick={loadData}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Loading
              </button>
            </div>
          </div>
        )}

        {/* Menu Grid */}
        {!loading && !error && (
          <>
            {filteredItems.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-zinc-500 text-sm font-semibold">No menu items match your search.</p>
              </div>
            ) : activeCategoryId ? (
              // Individual Category Filtered View
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              // All Items Categorized Sectional View
              <div className="space-y-12">
                {categories.map((category) => {
                  const catItems = getItemsByCategory(category.id);
                  if (catItems.length === 0) return null;

                  return (
                    <div key={category.id} className="scroll-mt-36" id={category.id}>
                      <div className="flex items-center gap-2.5 mb-6 border-b border-zinc-900 pb-3">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                        <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl uppercase">
                          {category.name}
                        </h2>
                        <span className="rounded-full bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-400">
                          {catItems.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {catItems.map((item) => (
                          <MenuCard key={item.id} item={item} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
