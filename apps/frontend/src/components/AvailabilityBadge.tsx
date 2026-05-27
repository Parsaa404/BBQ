import React from 'react';

interface AvailabilityBadgeProps {
  available: boolean;
}

export default function AvailabilityBadge({ available }: AvailabilityBadgeProps) {
  if (available) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot"></span>
        Available
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
      Sold Out
    </span>
  );
}
