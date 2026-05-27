import React from 'react';
import { MenuItem, api } from '../services/api';
import AvailabilityBadge from './AvailabilityBadge';
import { Flame } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const imageUrl = item.imageUrl ? `${api.baseUrl}${item.imageUrl}` : null;

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${
        item.available
          ? 'border-zinc-800 bg-zinc-900/50 hover:border-orange-500/40 hover:shadow-[0_8px_30px_rgba(255,87,34,0.1)] hover:-translate-y-1'
          : 'border-zinc-900 bg-zinc-900/20 opacity-60'
      }`}
    >
      {/* Image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={item.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-700">
            <Flame className="h-10 w-10 text-zinc-800 transition-colors group-hover:text-orange-500/20" />
            <span className="mt-2 text-xs font-medium text-zinc-600">Street BBQ Grill</span>
          </div>
        )}

        {/* Availability Badge floating on top */}
        <div className="absolute top-3 right-3 z-10">
          <AvailabilityBadge available={item.available} />
        </div>
      </div>

      {/* Info container */}
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-zinc-100 md:text-lg group-hover:text-orange-400 transition-colors">
            {item.name}
          </h3>
          <span className="text-base font-extrabold text-orange-500 md:text-lg shrink-0">
            RM {parseFloat(item.price).toFixed(2)}
          </span>
        </div>
        <p className="mt-2 text-xs text-zinc-400 line-clamp-2 flex-1 md:text-sm leading-relaxed">
          {item.description}
        </p>
      </div>
    </div>
  );
}
