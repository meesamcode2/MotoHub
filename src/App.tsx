import { useCallback, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { CatalogSection } from './components/CatalogSection';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MotorcycleDetailModal } from './components/MotorcycleDetailModal';
import { ShowroomSections } from './components/ShowroomSections';
import { HERO_MOTORCYCLE, type Motorcycle } from './data/motorcycles';
import type { BookingIntent, BookingRequestType } from './types/chat';

export default function App() {
  const [detailBike, setDetailBike] = useState<Motorcycle | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [bookingIntent, setBookingIntent] = useState<BookingIntent | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<{ text: string; id: number } | null>(null);

  const openBookingForBike = useCallback(
    (bike: Motorcycle, type: BookingRequestType, finish?: string) => {
      setDetailBike(null);
      setBookingIntent({
        type,
        motorcycleId: bike.id,
        motorcycleName: bike.name,
        finish,
        openedAt: Date.now(),
      });
      setChatOpen(true);
    },
    []
  );

  const openGeneralBooking = useCallback(() => {
    setDetailBike(null);
    setBookingIntent({
      type: 'Test Ride',
      motorcycleId: HERO_MOTORCYCLE.id,
      motorcycleName: HERO_MOTORCYCLE.name,
      openedAt: Date.now(),
    });
    setChatOpen(true);
  }, []);

  const openAssistantWithPrompt = useCallback((text: string) => {
    setPendingPrompt({ text, id: Date.now() });
    setChatOpen(true);
  }, []);

  const clearPendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F4F4F5]">
      <Header onOpenBooking={openGeneralBooking} />

      <main>
        <Hero
          onOpenChat={() => setChatOpen(true)}
          onInspectFlagship={() => setDetailBike(HERO_MOTORCYCLE)}
        />

        <CatalogSection
          onSelectDetails={(bike) => setDetailBike(bike)}
          onBookBike={(bike) => openBookingForBike(bike, 'Motorcycle Booking')}
          onTestRide={(bike) => openBookingForBike(bike, 'Test Ride')}
        />

        <ShowroomSections onAskAssistant={openAssistantWithPrompt} />
      </main>

      <Footer onOpenChat={() => setChatOpen(true)} />

      {/* Motorcycle Specification Detail Modal */}
      <MotorcycleDetailModal
        motorcycle={detailBike}
        onClose={() => setDetailBike(null)}
        onBookBike={(bike, finishName) =>
          openBookingForBike(bike, 'Motorcycle Booking', finishName)
        }
        onTestRide={(bike, finishName) => openBookingForBike(bike, 'Test Ride', finishName)}
      />

      {/* Interactive n8n Concierge Chatbot & Booking Drawer */}
      <ConciergeDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        bookingIntent={bookingIntent}
        pendingPrompt={pendingPrompt}
        onPendingPromptConsumed={clearPendingPrompt}
      />

      {/* Subtle Floating Concierge Launcher (hidden while drawer is open) */}
      {!chatOpen ? (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Open MotoHub Concierge Chatbot"
          className="fixed bottom-5 right-5 z-30 inline-flex min-h-[48px] items-center gap-2.5 rounded-md border border-white/15 bg-[#141619]/95 px-4 py-3 text-sm font-semibold text-[#F4F4F5] shadow-lg backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-[#DC2626] hover:bg-[#1B1E23]"
        >
          <MessageSquare className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
          <span className="whitespace-nowrap">Concierge</span>
        </button>
      ) : null}
    </div>
  );
}
