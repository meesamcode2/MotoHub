import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { formatPrice, MOTORCYCLES } from '../data/motorcycles';

interface ShowroomSectionsProps {
  onAskAssistant: (prompt: string) => void;
}

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Select Your Motorcycle',
    description:
      'Compare displacements, chassis specs, and pricing across our six showroom classes before opening a reservation or test ride request.',
  },
  {
    number: '02',
    title: 'Confirm Live Availability',
    description:
      'Send your model inquiry or preferred ride window through the MotoHub Concierge. Every message routes directly through your n8n webhook.',
  },
  {
    number: '03',
    title: 'Record Booking in Sheets',
    description:
      'Your n8n workflow validates inventory and writes confirmed reservations to Google Sheets — returning the real response directly in chat.',
  },
];

const TERM_OPTIONS = [24, 36, 48, 60, 72];

export function ShowroomSections({ onAskAssistant }: ShowroomSectionsProps) {
  const [selectedBikeId, setSelectedBikeId] = useState(MOTORCYCLES[0].id);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [termMonths, setTermMonths] = useState(60);
  const [apr, setApr] = useState(5.9);

  const selectedBike = useMemo(
    () => MOTORCYCLES.find((b) => b.id === selectedBikeId) ?? MOTORCYCLES[0],
    [selectedBikeId]
  );

  const estimate = useMemo(() => {
    const downPayment = Math.round((selectedBike.price * downPaymentPercent) / 100);
    const principal = Math.max(0, selectedBike.price - downPayment);
    const monthlyRate = apr / 100 / 12;

    if (principal === 0) {
      return { downPayment, principal: 0, monthlyPayment: 0, totalInterest: 0 };
    }

    const monthlyPayment =
      monthlyRate === 0
        ? principal / termMonths
        : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));

    const totalPaid = monthlyPayment * termMonths;
    const totalInterest = Math.max(0, totalPaid - principal);

    return {
      downPayment,
      principal,
      monthlyPayment,
      totalInterest,
    };
  }, [selectedBike.price, downPaymentPercent, termMonths, apr]);

  return (
    <>
      {/* How Booking Works */}
      <section
        id="process"
        className="border-t border-white/[0.08] bg-[#101215] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-zinc-400">
              Direct Dealership Workflow
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-bold leading-none text-[#F4F4F5] [text-wrap:balance]">
              From Showroom Browsing to Confirmed Ride
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-10 md:grid-cols-3 md:gap-10">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col">
                <span className="font-mono text-sm font-medium text-[#DC2626] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-[#F4F4F5]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Financing Estimator */}
      <section
        id="financing"
        className="border-t border-white/[0.08] bg-[#0B0C0E] py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:px-10">
          {/* Controls Column */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-zinc-400">
              Financing Estimator
            </p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,2.85rem)] font-bold leading-none text-[#F4F4F5] [text-wrap:balance]">
              Plan Your Monthly Payment
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              Adjust your preferred motorcycle, down payment, term length, and estimated APR for an
              indicative monthly installment calculation. Final financing terms are subject to
              dealership approval.
            </p>

            <div className="mt-8 space-y-6">
              {/* Model Select */}
              <div>
                <label
                  htmlFor="finance-model"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Motorcycle Model
                </label>
                <select
                  id="finance-model"
                  value={selectedBikeId}
                  onChange={(e) => setSelectedBikeId(e.target.value)}
                  className="mt-2 min-h-[44px] w-full rounded-md border border-white/[0.12] bg-[#141619] px-3.5 text-sm text-[#F4F4F5] focus:border-[#DC2626] focus:outline-none"
                >
                  {MOTORCYCLES.map((bike) => (
                    <option key={bike.id} value={bike.id}>
                      {bike.name} — {formatPrice(bike.price)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Down Payment Slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="finance-down" className="font-medium text-zinc-400">
                    Down Payment
                  </label>
                  <span className="font-mono text-sm text-[#F4F4F5] tabular-nums">
                    {downPaymentPercent}% ({formatPrice(estimate.downPayment)})
                  </span>
                </div>
                <input
                  id="finance-down"
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="moto-slider mt-3"
                />
              </div>

              {/* Term Selector Buttons */}
              <div>
                <span className="block text-xs font-medium text-zinc-400">
                  Loan Term (Months)
                </span>
                <div className="mt-2 grid grid-cols-5 gap-2">
                  {TERM_OPTIONS.map((months) => {
                    const active = months === termMonths;
                    return (
                      <button
                        key={months}
                        type="button"
                        onClick={() => setTermMonths(months)}
                        className={`min-h-[42px] rounded-md font-mono text-sm tabular-nums transition-colors ${
                          active
                            ? 'bg-[#DC2626] font-medium text-white'
                            : 'border border-white/[0.1] bg-[#141619] text-zinc-300 hover:bg-[#1E2126]'
                        }`}
                      >
                        {months}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* APR Slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="finance-apr" className="font-medium text-zinc-400">
                    Estimated APR
                  </label>
                  <span className="font-mono text-sm text-[#F4F4F5] tabular-nums">
                    {apr.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="finance-apr"
                  type="range"
                  min={0}
                  max={14}
                  step={0.1}
                  value={apr}
                  onChange={(e) => setApr(Number(e.target.value))}
                  className="moto-slider mt-3"
                />
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#141619] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-zinc-400">
                Estimated Monthly Payment
              </p>
              <div className="mt-3 font-mono text-[clamp(2.5rem,4vw,3.5rem)] font-medium leading-none text-[#F4F4F5] tabular-nums">
                {formatPrice(Math.round(estimate.monthlyPayment))}
                <span className="ml-2 font-sans text-sm font-normal text-zinc-400">
                  / month
                </span>
              </div>

              <dl className="mt-8 divide-y divide-white/[0.08] text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Vehicle Price</dt>
                  <dd className="font-mono text-zinc-100 tabular-nums">
                    {formatPrice(selectedBike.price)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Down Payment</dt>
                  <dd className="font-mono text-zinc-100 tabular-nums">
                    -{formatPrice(estimate.downPayment)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Amount Financed</dt>
                  <dd className="font-mono text-zinc-100 tabular-nums">
                    {formatPrice(estimate.principal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-zinc-400">Estimated Total Interest</dt>
                  <dd className="font-mono text-zinc-100 tabular-nums">
                    {formatPrice(Math.round(estimate.totalInterest))}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() =>
                onAskAssistant(
                  `I am interested in financing the ${selectedBike.name} (${formatPrice(selectedBike.price)}) with ${downPaymentPercent}% down over ${termMonths} months. Can you confirm availability and next steps?`
                )
              }
              className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#EF4444]"
            >
              <span>Inquire About This Plan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
