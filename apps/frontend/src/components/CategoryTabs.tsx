import React from 'react';
import { Category } from '../services/api';

interface CategoryTabsProps {
  categories: Category[];
  activeCategoryId: string | null;
  onTabSelect: (id: string | null) => void;
}

export default function CategoryTabs({ categories, activeCategoryId, onTabSelect }: CategoryTabsProps) {
  return (
    <div className="sticky top-[72px] z-30 w-full border-b border-zinc-900/60 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex gap-2 overflow-x-auto py-3.5 no-scrollbar scroll-smooth">
          <button
            onClick={() => onTabSelect(null)}
            className={`whitespace-nowrap rounded-full px-4.5 py-2 text-xs font-bold transition-all duration-200 md:text-sm ${
              activeCategoryId === null
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'bg-zinc-900/90 text-zinc-400 border border-zinc-800/80 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            All Items
          </button>
          
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onTabSelect(category.id)}
              className={`whitespace-nowrap rounded-full px-4.5 py-2 text-xs font-bold transition-all duration-200 md:text-sm ${
                activeCategoryId === category.id
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                  : 'bg-zinc-900/90 text-zinc-400 border border-zinc-800/80 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
