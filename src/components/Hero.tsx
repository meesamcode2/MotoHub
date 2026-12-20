import { ArrowDownRight, MessageSquare } from 'lucide-react';
import { HERO_MOTORCYCLE, formatPrice } from '../data/motorcycles';
import { MotoImage } from './MotoImage';

interface HeroProps {
  onOpenChat: () => void;
  onInspectFlagship: () => void;
}

const HIGHLIGHTS = [
  { value: '6 Classes', label: 'Sport to Heritage showroom lineup' },
  { value: '48 Hours', label: 'Typical test ride reservation window' },
  { value: 'Live Sync', label: 'Inventory & bookings via n8n webhook' },
  { value: '5.9% APR', label: 'Representative financing estimate' },
];

export function Hero({ onOpenChat, onInspectFlagship }: HeroProps) {
  return (
    <section id="top" className="relative bg-[#0B0C0E]">
      {/* Full-bleed Hero Frame */}
      <div className="relative min-h-[560px] w-full overflow-hidden lg:min-h-[680px]">
        <MotoImage
          src={HERO_MOTORCYCLE.image}
          alt={HERO_MOTORCYCLE.imageAlt}
          label={HERO_MOTORCYCLE.name}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Measured directional scrim ensuring >= 4.5:1 contrast over media */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/55 to-[#0B0C0E]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/90 via-[#0B0C0E]/35 to-transparent"
        />

        {/* Hero Copy Overlay */}
        <div className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-6 pb-14 pt-24 lg:min-h-[680px] lg:px-10 lg:pb-20">
          <div className="max-w-2xl">
            <p className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-zinc-300">
              <span>2026 Flagship</span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span>{HERO_MOTORCYCLE.name}</span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-zinc-200">
                {formatPrice(HERO_MOTORCYCLE.price)}
              </span>
            </p>

            <h1 className="font-display text-[clamp(2.75rem,6vw,5rem)] font-bold leading-[0.95] tracking-[0.01em] text-[#F4F4F5] [text-wrap:balance]">
              Precision Machines, Ready for the Road
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Browse curated performance motorcycles, compare technical specs, and verify real-time
              availability or reserve a test ride directly with our booking concierge.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#motorcycles"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#EF4444]"
              >
                Explore Motorcycles
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-white/20 bg-[#0B0C0E]/60 px-6 py-3 text-sm font-semibold text-[#F4F4F5] whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-white/40 hover:bg-white/10"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Ask Concierge
              </button>

              <button
                type="button"
                onClick={onInspectFlagship}
                className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-zinc-300 whitespace-nowrap shrink-0 underline-offset-4 hover:text-white hover:underline"
              >
                View V4R Specs
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column Showroom Highlights Row */}
      <div className="border-y border-white/[0.08] bg-[#101215]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/[0.06] px-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:px-10">
          {HIGHLIGHTS.map((item) => (
            <div key={item.value} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <div className="font-mono text-xl font-medium tracking-tight text-[#F4F4F5] tabular-nums lg:text-2xl">
                {item.value}
              </div>
              <div className="mt-1 text-xs leading-snug text-zinc-400">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
