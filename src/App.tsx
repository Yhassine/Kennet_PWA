import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Header from "./components/Header";
import BottomNav from "./components/BottomNav";
import AccommodationModal from "./components/AccommodationModal";
import BookingDrawer from "./components/BookingDrawer";
import VisitModal from "./components/VisitModal";
import MapView from "./components/MapView";
import InstallPwaBanner from "./components/InstallPwaBanner";

import ExploreView from "./views/ExploreView";
import SavedView from "./views/SavedView";
import BookingsView from "./views/BookingsView";
import ProfileView from "./views/ProfileView";
import GuestAuthView from "./views/GuestAuthView";

import { ACCOMMODATIONS } from "./data/accommodations";
import type { Accommodation, Booking, CategoryId, GuestUser } from "./types/guest";
import { supabase } from "./lib/supabaseClient";
import { toGuestUser } from "./lib/guestUser";

export default function App() {
  const [currentUser, setCurrentUser] = useState<GuestUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isRecoveryFlow, setIsRecoveryFlow] = useState(false);
  const isRecoveryFlowRef = useRef(false);
  const inFlightResolveRef = useRef<{ userId: string; promise: Promise<void> } | null>(null);

  const updateRecoveryFlow = useCallback((active: boolean) => {
    isRecoveryFlowRef.current = active;
    setIsRecoveryFlow(active);
  }, []);

  const resolveAuthenticatedGuest = useCallback(async (user: User | null | undefined) => {
    if (!user?.phone_confirmed_at) {
      setCurrentUser(null);
      return;
    }

    if (inFlightResolveRef.current?.userId === user.id) {
      return inFlightResolveRef.current.promise;
    }

    const run = (async () => {
      const metaRole = user.user_metadata?.tipo_usuario;
      if (typeof metaRole === "string" && metaRole !== "hospede") {
        await supabase.auth.signOut().catch(() => undefined);
        setCurrentUser(null);
        setAuthNotice("Esta aplicação é exclusiva para hóspedes. Use o Portal de Parceiros para aceder à sua conta.");
        return;
      }

      let profileName: string | null = null;
      try {
        const { data } = await supabase
          .from("profiles")
          .select("nome, tipo_usuario")
          .eq("id", user.id)
          .maybeSingle();

        if (data) {
          if (data.tipo_usuario && data.tipo_usuario !== "hospede") {
            await supabase.auth.signOut().catch(() => undefined);
            setCurrentUser(null);
            setAuthNotice("Esta aplicação é exclusiva para hóspedes. Use o Portal de Parceiros para aceder à sua conta.");
            return;
          }
          profileName = typeof data.nome === "string" ? data.nome : null;
        }
      } catch {
        // Ignora erro de rede pontual ao consultar perfil e usa metadados da sessão confirmada.
      }

      setAuthNotice(null);
      setCurrentUser(toGuestUser(user, profileName));
    })().finally(() => {
      if (inFlightResolveRef.current?.userId === user.id) {
        inFlightResolveRef.current = null;
      }
    });

    inFlightResolveRef.current = { userId: user.id, promise: run };
    return run;
  }, []);

  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active || isRecoveryFlowRef.current) return;
      void resolveAuthenticatedGuest(session?.user).finally(() => {
        if (active) setIsLoadingAuth(false);
      });
    });

    void supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Falha ao carregar sessão do hóspede:", error.message);
        setCurrentUser(null);
      } else if (!isRecoveryFlowRef.current) {
        await resolveAuthenticatedGuest(data.session?.user);
      }
      if (active) setIsLoadingAuth(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [resolveAuthenticatedGuest]);

  const handleLogout = async () => {
    setLogoutError(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Falha ao terminar sessão do hóspede:", error.message);
      setLogoutError("Não foi possível terminar a sessão. Tente novamente.");
    }
  };

  // Navigation tab
  const [currentTab, setCurrentTab] = useState<"explore" | "map" | "saved" | "bookings" | "profile">("explore");

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [selectedProvince, setSelectedProvince] = useState<string>("all");
  const [searchBairro, setSearchBairro] = useState<string>("all");
  const [rentalFilter, setRentalFilter] = useState<"all" | "monthly" | "daily">("all");

  // Saved / Favorites
  const [savedIds, setSavedIds] = useState<string[]>(["acc-7", "acc-1"]);

  // Bookings / Scheduled Visits
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: "RES-10441",
      accommodationId: "acc-1",
      accommodationTitle: "Pensão Central Baixa Maputo",
      accommodationImage: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
      city: "Baixa",
      province: "maputo_cidade",
      startDate: "2026-11-20",
      endDate: "2026-11-22",
      type: "diaria",
      totalPriceMZN: 4900,
      status: "confirmado",
      paymentMethod: "mpesa",
      clientCode: "KEN-MZ-1044",
      createdAt: new Date().toISOString(),
    },
  ]);

  // Modals & Drawers
  const [selectedAccommodation, setSelectedAccommodation] = useState<Accommodation | null>(null);
  const [bookingAccommodation, setBookingAccommodation] = useState<Accommodation | null>(null);
  const [visitAccommodation, setVisitAccommodation] = useState<Accommodation | null>(null);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookingSuccess = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setBookingAccommodation(null);
    setSelectedAccommodation(null);
    setCurrentTab("bookings");
  };

  const handleVisitSuccess = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setVisitAccommodation(null);
    setCurrentTab("bookings");
  };

  // Filter accommodations
  const filteredAccommodations = ACCOMMODATIONS.filter((acc) => {
    // Category filter
    if (selectedCategory !== "all" && acc.category !== selectedCategory) {
      return false;
    }

    // Rental type filter (all | monthly | daily)
    if (rentalFilter === "monthly" && !acc.isHouseRental) {
      return false;
    }
    if (rentalFilter === "daily" && acc.isHouseRental) {
      return false;
    }

    // Province filter
    if (selectedProvince !== "all" && acc.province !== selectedProvince) {
      return false;
    }

    // Bairro / Zona filter
    if (searchBairro !== "all") {
      const bLower = searchBairro.toLowerCase();
      const matchCity = acc.city.toLowerCase().includes(bLower);
      const matchAddress = acc.address.toLowerCase().includes(bLower);
      if (!matchCity && !matchAddress) {
        return false;
      }
    }

    return true;
  });

  // If user is logged out, show dedicated Guest Auth view
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-[#0A0B0D] text-white flex items-center justify-center">
        <p role="status" className="text-sm text-neutral-300">A verificar a sua sessão...</p>
      </div>
    );
  }

  if (!currentUser || isRecoveryFlow) {
    return (
      <GuestAuthView
        externalError={authNotice}
        onClearExternalError={() => setAuthNotice(null)}
        onRecoveryFlowChange={updateRecoveryFlow}
        onLoginSuccess={(user) => resolveAuthenticatedGuest(user)}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-[#F6F8FA] text-slate-900 flex flex-col ${currentTab === "map" ? "h-screen overflow-hidden" : "pb-20 sm:pb-24"}`}>
      {logoutError && (
        <p role="alert" className="fixed top-3 left-3 right-3 z-50 rounded-lg border border-red-500/60 bg-red-950/90 p-3 text-center text-sm text-red-200">
          {logoutError}
        </p>
      )}

      {/* Main Header */}
      <Header user={currentUser} onLogout={() => void handleLogout()} />

      {/* Install PWA Prompt Banner */}
      <InstallPwaBanner />

      {/* Views Router */}
      <main className="flex-1">
        {currentTab === "explore" && (
          <ExploreView
            accommodations={filteredAccommodations}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectAccommodation={setSelectedAccommodation}
            onStartVisit={(acc) => setVisitAccommodation(acc)}
            onStartBooking={(acc) => setBookingAccommodation(acc)}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedProvince={selectedProvince}
            onSelectProvince={setSelectedProvince}
            rentalFilter={rentalFilter}
            onSelectRentalFilter={setRentalFilter}
            searchBairro={searchBairro}
            onSelectBairro={setSearchBairro}
          />
        )}

        {currentTab === "map" && (
          <MapView
            accommodations={filteredAccommodations}
            onSelectAccommodation={setSelectedAccommodation}
            onStartBooking={(acc) => setBookingAccommodation(acc)}
            onStartVisit={(acc) => setVisitAccommodation(acc)}
          />
        )}

        {currentTab === "saved" && (
          <SavedView
            accommodations={ACCOMMODATIONS}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectAccommodation={setSelectedAccommodation}
            onGoToExplore={() => setCurrentTab("explore")}
          />
        )}

        {currentTab === "bookings" && (
          <BookingsView
            bookings={bookings}
            onGoToExplore={() => setCurrentTab("explore")}
          />
        )}

        {currentTab === "profile" && (
          <ProfileView
            user={currentUser}
            onLogout={() => void handleLogout()}
          />
        )}
      </main>

      {/* Detail Modal */}
      {selectedAccommodation && (
        <AccommodationModal
          accommodation={selectedAccommodation}
          onClose={() => setSelectedAccommodation(null)}
          onStartBooking={(acc) => {
            setSelectedAccommodation(null);
            setBookingAccommodation(acc);
          }}
          onStartVisit={(acc) => {
            setSelectedAccommodation(null);
            setVisitAccommodation(acc);
          }}
        />
      )}

      {/* Booking / Lease Drawer */}
      {bookingAccommodation && (
        <BookingDrawer
          accommodation={bookingAccommodation}
          user={currentUser}
          onClose={() => setBookingAccommodation(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {/* Visit Schedule Modal */}
      {visitAccommodation && (
        <VisitModal
          accommodation={visitAccommodation}
          user={currentUser}
          onClose={() => setVisitAccommodation(null)}
          onConfirmVisit={handleVisitSuccess}
        />
      )}

      {/* Bottom PWA Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        savedCount={savedIds.length}
        bookingsCount={bookings.length}
      />
    </div>
  );
}
