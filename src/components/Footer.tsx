interface FooterProps {
  onOpenChat: () => void;
}

export function Footer({ onOpenChat }: FooterProps) {
  return (
    <footer
      id="showroom"
      className="border-t border-white/[0.08] bg-[#0B0C0E] py-14 text-sm text-zinc-400"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="font-display text-2xl font-bold tracking-[0.04em] text-[#F4F4F5]">
              MotoHub
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
              Performance motorcycle showroom and concierge booking platform wired to your live n8n
              inventory and Google Sheets workflow.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-zinc-200">
              Explore
            </h3>
            <ul className="mt-3 space-y-2.5">
              <li>
                <a href="#motorcycles" className="transition-colors hover:text-white">
                  Motorcycle Lineup
                </a>
              </li>
              <li>
                <a href="#process" className="transition-colors hover:text-white">
                  How Booking Works
                </a>
              </li>
              <li>
                <a href="#financing" className="transition-colors hover:text-white">
                  Financing Estimator
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="transition-colors hover:text-white"
                >
                  Open Concierge Chat
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-zinc-200">
              Showroom Hours
            </h3>
            <ul className="mt-3 space-y-2 text-zinc-400 tabular-nums">
              <li>Mon – Fri: 09:00 – 19:00</li>
              <li>Saturday: 10:00 – 18:00</li>
              <li>Sunday: By Appointment</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-zinc-200">
              Location & Contact
            </h3>
            <address className="mt-3 not-italic leading-relaxed text-zinc-400">
              410 Foundry Avenue, West District
              <br />
              concierge@motohub.example
              <br />
              <span className="font-mono text-xs">+1 (555) 014-8890</span>
            </address>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MotoHub. All rights reserved.</p>
          <p>
            Sample showroom specifications shown. Real bookings require a connected n8n workflow.
          </p>
        </div>
      </div>
    </footer>
  );
}
