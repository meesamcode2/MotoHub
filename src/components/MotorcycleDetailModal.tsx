import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { formatPrice, type Motorcycle } from '../data/motorcycles';
import { MotoImage } from './MotoImage';

interface MotorcycleDetailModalProps {
  motorcycle: Motorcycle | null;
  onClose: () => void;
  onBookBike: (bike: Motorcycle, finishName?: string) => void;
  onTestRide: (bike: Motorcycle, finishName?: string) => void;
}

export function MotorcycleDetailModal({
  motorcycle,
  onClose,
  onBookBike,
  onTestRide,
}: MotorcycleDetailModalProps) {
  const [selectedFinishIndex, setSelectedFinishIndex] = useState(0);

  useEffect(() => {
    setSelectedFinishIndex(0);
  }, [motorcycle?.id]);

  useEffect(() => {
    if (!motorcycle) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [motorcycle, onClose]);

  if (!motorcycle) return null;

  const activeFinish = motorcycle.finishes[selectedFinishIndex] ?? motorcycle.finishes[0];

  const specRows = [
    { label: 'Engine', value: motorcycle.engine },
    { label: 'Displacement / Pack', value: motorcycle.displacement },
    { label: 'Peak Output', value: `${motorcycle.horsepower} hp` },
    { label: 'Peak Torque', value: motorcycle.torque },
    { label: 'Transmission', value: motorcycle.transmission },
    { label: 'Weight', value: motorcycle.weight },
    { label: 'Seat Height', value: motorcycle.seatHeight },
    { label: 'Fuel / Range', value: motorcycle.fuelCapacity },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-white/[0.1] bg-[#141619] text-[#F4F4F5]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close motorcycle details"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#0B0C0E]/80 text-zinc-200 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Media Column */}
          <div className="flex flex-col bg-[#0F1114] lg:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-72">
              <MotoImage
                src={motorcycle.image}
                alt={motorcycle.imageAlt}
                label={motorcycle.name}
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="flex-1 p-6">
              <h4 className="text-xs font-medium tracking-wide text-zinc-400">
                Key Equipment Highlights
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-300">
                {motorcycle.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="border-b border-white/[0.06] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Specifications & Purchase Module */}
          <div className="flex flex-col p-6 sm:p-8 lg:col-span-6">
            <p className="flex items-center gap-2 text-xs text-zinc-400">
              <span>{motorcycle.series}</span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span className="font-mono tabular-nums">{motorcycle.year}</span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span>{motorcycle.category}</span>
            </p>

            <h3
              id="detail-modal-title"
              className="mt-2 font-display text-4xl font-bold leading-none text-[#F4F4F5]"
            >
              {motorcycle.name}
            </h3>

            <div className="mt-3 font-mono text-2xl font-medium text-[#F4F4F5] tabular-nums">
              {formatPrice(motorcycle.price)}
              <span className="ml-2 font-sans text-xs font-normal text-zinc-400">
                Estimated MSRP before fees
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-400">{motorcycle.summary}</p>

            {/* Finish Selector */}
            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Preferred Finish</span>
                <span className="font-medium text-zinc-200">{activeFinish.name}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {motorcycle.finishes.map((finish, index) => {
                  const active = index === selectedFinishIndex;
                  return (
                    <button
                      key={finish.name}
                      type="button"
                      onClick={() => setSelectedFinishIndex(index)}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#DC2626] bg-white/[0.06] text-white'
                          : 'border-white/10 bg-transparent text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/25"
                        style={{ backgroundColor: finish.swatch }}
                        aria-hidden="true"
                      />
                      <span>{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technical Specifications Table */}
            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <h4 className="text-xs font-medium tracking-wide text-zinc-400">
                Technical Specifications
              </h4>
              <dl className="mt-3 divide-y divide-white/[0.06] text-sm">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-4 py-2"
                  >
                    <dt className="text-zinc-400">{row.label}</dt>
                    <dd className="text-right font-mono text-xs text-zinc-200 tabular-nums sm:text-sm">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Honest Live Inventory Note + Action Buttons */}
            <div className="mt-6 rounded-md border border-white/[0.08] bg-[#0F1114] p-3.5 text-xs leading-relaxed text-zinc-400">
              Submitting a request sends your preferred model and finish directly to our connected
              n8n workflow to check real-time inventory and log bookings in Google Sheets.
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onBookBike(motorcycle, activeFinish.name)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#EF4444]"
              >
                Book Motorcycle
              </button>
              <button
                type="button"
                onClick={() => onTestRide(motorcycle, activeFinish.name)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-[#F4F4F5] transition-colors hover:border-white/30 hover:bg-white/[0.05]"
              >
                Schedule Test Ride
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
