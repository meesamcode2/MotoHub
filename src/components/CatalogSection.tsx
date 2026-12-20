import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  formatPrice,
  MOTORCYCLE_CATEGORIES,
  MOTORCYCLES,
  type Motorcycle,
  type MotorcycleCategory,
} from '../data/motorcycles';
import { MotoImage } from './MotoImage';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'power-desc';

interface CatalogSectionProps {
  onSelectDetails: (bike: Motorcycle) => void;
  onBookBike: (bike: Motorcycle) => void;
  onTestRide: (bike: Motorcycle) => void;
}

export function CatalogSection({
  onSelectDetails,
  onBookBike,
  onTestRide,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MotorcycleCategory>('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredMotorcycles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const list = MOTORCYCLES.filter((bike) => {
      const matchesCategory =
        selectedCategory === 'All' || bike.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        bike.name.toLowerCase().includes(normalizedQuery) ||
        bike.category.toLowerCase().includes(normalizedQuery) ||
        bike.series.toLowerCase().includes(normalizedQuery) ||
        bike.engine.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'power-desc') {
      return [...list].sort((a, b) => b.horsepower - a.horsepower);
    }
    return list;
  }, [selectedCategory, query, sortBy]);

  return (
    <section
      id="motorcycles"
      className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-zinc-400">
            Showroom Catalog · 2026 Collection
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-none text-[#F4F4F5] [text-wrap:balance]">
            Current Motorcycle Lineup
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Representative showroom specifications are listed below. Live stock status and Google
            Sheets booking confirmations are handled directly through our connected assistant.
          </p>
        </div>

        <div className="text-sm font-mono text-zinc-400 tabular-nums shrink-0">
          {filteredMotorcycles.length}{' '}
          {filteredMotorcycles.length === 1 ? 'model' : 'models'} shown
        </div>
      </div>

      {/* Interactive Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Segmented Controls */}
        <div
          role="tablist"
          aria-label="Filter motorcycles by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {MOTORCYCLE_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-[#141619] text-zinc-300 hover:bg-[#1E2126] hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search models or engines"
              aria-label="Search motorcycles"
              className="min-h-[40px] w-full rounded-md border border-white/[0.1] bg-[#141619] pl-9 pr-9 text-sm text-[#F4F4F5] placeholder:text-zinc-500 transition-colors focus:border-[#DC2626] focus:outline-none sm:w-56"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <label className="sr-only" htmlFor="catalog-sort">
            Sort motorcycles
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[40px] rounded-md border border-white/[0.1] bg-[#141619] px-3 text-sm text-[#F4F4F5] transition-colors focus:border-[#DC2626] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="power-desc">Output: Highest Power</option>
          </select>
        </div>
      </div>

      {/* Responsive 3-column Product Grid */}
      {filteredMotorcycles.length === 0 ? (
        <div className="mt-12 rounded-lg border border-white/[0.08] bg-[#141619] px-6 py-16 text-center">
          <p className="font-display text-2xl font-semibold text-[#F4F4F5]">
            No motorcycles match your filters
          </p>
          <p className="mt-2 text-sm text-zinc-400">
            Clear your search or choose another category to view the full lineup.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="mt-6 min-h-[40px] rounded-md border border-white/15 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredMotorcycles.map((bike) => (
            <article
              key={bike.id}
              className="group flex flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#141619] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/[0.16]"
            >
              {/* Uniform 4:3 Studio Photo */}
              <button
                type="button"
                onClick={() => onSelectDetails(bike)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#101215] text-left focus-visible:outline-offset-[-2px]"
                aria-label={`View specifications for ${bike.name}`}
              >
                <MotoImage
                  src={bike.image}
                  alt={bike.imageAlt}
                  label={bike.name}
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              {/* Card Content — strictly unboxed typographic metadata */}
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span>{bike.category}</span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{bike.displacement}</span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{bike.horsepower} hp</span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-bold tracking-[0.01em] text-[#F4F4F5]">
                    {bike.name}
                  </h3>
                  <span className="font-mono text-base font-medium text-[#F4F4F5] tabular-nums shrink-0">
                    {formatPrice(bike.price)}
                  </span>
                </div>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-zinc-400">
                  {bike.summary}
                </p>

                {/* Primary & Secondary Actions */}
                <div className="mt-6 flex flex-col gap-2.5 border-t border-white/[0.06] pt-5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onBookBike(bike)}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#DC2626] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#EF4444]"
                    >
                      Book Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onTestRide(bike)}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-white/15 bg-transparent px-3 py-2 text-xs font-semibold text-[#F4F4F5] whitespace-nowrap transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.05]"
                    >
                      Test Ride
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectDetails(bike)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-[#F4F4F5]"
                  >
                    <span>Full Specifications</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
