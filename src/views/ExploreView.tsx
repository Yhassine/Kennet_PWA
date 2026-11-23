import { useState, type FormEvent } from "react";
import {
  MapPin,
  Building2,
  Home,
  Calendar,
  CalendarCheck,
  Users,
  Search,
  LayoutGrid,
  Map,
  Sparkles,
  Bed,
  Palmtree,
  Gem,
  Trees,
} from "lucide-react";
import AccommodationCard from "../components/AccommodationCard";
import SplitMapView from "../components/SplitMapView";
import { CATEGORIES, PROVINCES } from "../data/accommodations";
import type { Accommodation, CategoryId } from "../types/guest";

interface ExploreViewProps {
  accommodations: Accommodation[];
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onSelectAccommodation: (acc: Accommodation) => void;
  onStartVisit?: (acc: Accommodation) => void;
  onStartBooking?: (acc: Accommodation) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedProvince: string;
  onSelectProvince: (prov: string) => void;
  rentalFilter: "all" | "monthly" | "daily";
  onSelectRentalFilter: (filter: "all" | "monthly" | "daily") => void;
  searchBairro: string;
  onSelectBairro: (bairro: string) => void;
}

function getCategoryIcon(iconName?: string) {
  switch (iconName) {
    case "Sparkles":
      return <Sparkles className="w-4 h-4 inline-block" />;
    case "Home":
      return <Home className="w-4 h-4 inline-block" />;
    case "Hotel":
      return <Building2 className="w-4 h-4 inline-block" />;
    case "Bed":
      return <Bed className="w-4 h-4 inline-block" />;
    case "Palmtree":
      return <Palmtree className="w-4 h-4 inline-block" />;
    case "Gem":
      return <Gem className="w-4 h-4 inline-block" />;
    case "Trees":
      return <Trees className="w-4 h-4 inline-block" />;
    default:
      return <Home className="w-4 h-4 inline-block" />;
  }
}

export default function ExploreView({
  accommodations,
  savedIds = [],
  onToggleSave,
  onSelectAccommodation,
  onStartVisit,
  onStartBooking,
  selectedCategory,
  onSelectCategory,
  selectedProvince,
  onSelectProvince,
  rentalFilter,
  onSelectRentalFilter,
  searchBairro,
  onSelectBairro,
}: ExploreViewProps) {
  const [viewMode, setViewMode] = useState<"grid" | "split">("grid");
  const [checkIn, setCheckIn] = useState("2026-11-24");
  const [checkOut, setCheckOut] = useState("2026-11-26");
  const [guestsCount, setGuestsCount] = useState("2");

  // Get bairros for selected province
  const currentProvinceObj = PROVINCES.find((p) => p.id === selectedProvince);
  const bairrosList =
    selectedProvince === "all"
      ? [
          "Todos os Bairros",
          "Sommerschield",
          "Polana",
          "Baixa",
          "Costa do Sol",
          "Zimpeto",
          "Matola Rio",
          "Tofo",
          "Macuti",
          "Bilene",
        ]
      : currentProvinceObj?.bairros || ["Todos os Bairros"];

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  const handleResetFilters = () => {
    onSelectCategory("all");
    onSelectProvince("all");
    onSelectBairro("all");
    onSelectRentalFilter("all");
  };

  return (
    <main className="w-full">
      {/* =========================================================================
          HERO BANNER (MATCHING PROTOTYPE PROPORTIONS)
          ========================================================================= */}
      <section className="relative bg-gradient-to-br from-[#0F141C]/92 to-[#18202A]/96 bg-[url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center text-white pt-14 pb-28 md:pt-18 md:pb-24 px-4 md:px-8 text-center flex flex-col items-center justify-center border-b border-white/10">
        {/* Mozambique Flag Pill Badge */}
        <div className="inline-flex items-center gap-2 bg-[#D95A1A]/20 border border-[#D95A1A]/40 text-[#FFB38A] px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold mb-4 backdrop-blur-md shadow-sm">
          <span className="bg-white/20 text-white px-2 py-0.5 rounded text-[10px] md:text-xs font-bold tracking-wider">
            MZ
          </span>
          <span>A 1ª Plataforma Digital de Acomodações & Arrendamento de Casas de Moçambique</span>
        </div>

        {/* Hero Title */}
        <h1 className="font-['Bebas_Neue'] text-4xl sm:text-5xl md:text-6xl tracking-wide max-w-4xl leading-[1.08] mb-3 md:mb-4">
          ENCONTRE O SEU LAR OU REFÚGIO EM <span className="text-[#D95A1A]">MOÇAMBIQUE</span>
        </h1>

        {/* Hero Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mb-8 md:mb-10 font-normal leading-relaxed">
          Arrendamento de casas, vivendas e pensões verificadas com garantia de caução, gerador 24/7 e pagamento seguro por M-Pesa e e-Mola.
        </p>

        {/* =========================================================================
            FLOATING SEARCH BAR (EXACT PROTOTYPE PROPORTIONS)
            ========================================================================= */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full max-w-[1280px] bg-white text-slate-800 rounded-2xl shadow-2xl p-2.5 sm:p-3 md:p-3 flex flex-col md:flex-row items-stretch md:items-center gap-2 relative -mb-36 md:-mb-20 z-20 border border-[#D95A1A]/20"
        >
          {/* Field 1: Província */}
          <div className="flex-[1.1] min-w-[145px] flex flex-col px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <MapPin className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              PROVÍNCIA
            </span>
            <select
              id="search-province-select"
              value={selectedProvince}
              onChange={(e) => {
                onSelectProvince(e.target.value);
                onSelectBairro("all");
              }}
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full truncate"
            >
              {PROVINCES.map((prov) => (
                <option key={prov.id} value={prov.id}>
                  {prov.name}
                </option>
              ))}
            </select>
          </div>

          {/* Field 2: Bairro / Zona */}
          <div className="flex-[1.1] min-w-[145px] flex flex-col px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Building2 className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              BAIRRO / ZONA
            </span>
            <select
              id="search-bairro-select"
              value={searchBairro}
              onChange={(e) => onSelectBairro(e.target.value)}
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full truncate"
            >
              {bairrosList.map((b) => {
                const val = b === "Todos os Bairros" ? "all" : b;
                return (
                  <option key={val} value={val}>
                    {b}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Field 3: Modalidade de Estadia */}
          <div className="flex-[1.35] min-w-[185px] flex flex-col px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Home className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              MODALIDADE DE ESTADIA
            </span>
            <select
              id="search-stay-type"
              value={rentalFilter}
              onChange={(e) =>
                onSelectRentalFilter(e.target.value as "all" | "monthly" | "daily")
              }
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full"
            >
              <option value="all">Todas as Modalidades</option>
              <option value="monthly">Arrendamento de Casa (Mensal)</option>
              <option value="daily">Hospedagem / Pensão (Diária)</option>
            </select>
          </div>

          {/* Field 4: Check-in */}
          <div className="flex-1 min-w-[130px] flex flex-col px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Calendar className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              INÍCIO / CHECK-IN
            </span>
            <input
              type="date"
              id="search-checkin"
              required
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full"
            />
          </div>

          {/* Field 5: Check-out */}
          <div className="flex-1 min-w-[130px] flex flex-col px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <CalendarCheck className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              FIM / DURAÇÃO
            </span>
            <input
              type="date"
              id="search-checkout"
              required
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full"
            />
          </div>

          {/* Field 6: Pessoas */}
          <div className="flex-[0.9] min-w-[110px] flex flex-col px-3 py-1.5 border-b md:border-b-0 border-slate-200 text-left">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-0.5 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <Users className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              PESSOAS
            </span>
            <select
              id="search-guests"
              value={guestsCount}
              onChange={(e) => setGuestsCount(e.target.value)}
              className="border-none bg-transparent text-sm font-semibold text-slate-900 outline-none cursor-pointer p-0 w-full truncate"
            >
              <option value="1">1 Pessoa</option>
              <option value="2">2 Pessoas</option>
              <option value="4">Família (4+)</option>
              <option value="8">Grupo Grande (8+)</option>
            </select>
          </div>

          {/* Submit Search Button */}
          <button
            type="submit"
            className="shrink-0 bg-[#D95A1A] hover:bg-[#BF4C12] text-white font-bold rounded-xl px-7 py-3 text-sm md:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#D95A1A]/30 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Pesquisar</span>
          </button>
        </form>
      </section>

      {/* =========================================================================
          CONTROLS BAR: CATEGORY PILLS & VIEW MODE SWITCHER
          ========================================================================= */}
      <div className="mt-32 md:mt-20 px-4 md:px-8 max-w-[1380px] mx-auto w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Horizontal Category Pills */}
        <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-4 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isActive
                    ? "bg-[#D95A1A] border-[#D95A1A] text-white shadow-md shadow-[#D95A1A]/25"
                    : "bg-white border-slate-200 text-slate-700 hover:border-[#D95A1A] hover:text-[#D95A1A]"
                }`}
              >
                <span>{getCategoryIcon(cat.iconName)}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* View Mode Switcher (Grid vs Split Map) */}
        <div className="self-end md:self-center shrink-0 flex items-center bg-slate-100 border border-slate-200 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === "grid"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
            title="Visualização em Grelha"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Grelha</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === "split"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
            title="Visualização Dividida com Mapa"
          >
            <Map className="w-4 h-4" />
            <span>Mapa Dividido</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          CONTENT AREA: TRADITIONAL GRID OR SPLIT SCREEN MAP
          ========================================================================= */}
      <div className="max-w-[1380px] mx-auto w-full px-4 md:px-8 py-6">
        {accommodations.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
            <Search className="w-12 h-12 mx-auto text-slate-400 mb-3" />
            <h3 className="text-xl font-bold text-slate-800">
              Nenhum imóvel ou acomodação encontrada nesta seleção
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Tente selecionar outra província ou a categoria "Arrendamento de Casas".
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 px-5 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
            >
              Limpar Filtros
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {accommodations.map((acc) => (
              <AccommodationCard
                key={acc.id}
                accommodation={acc}
                isSaved={savedIds.includes(acc.id)}
                onToggleSave={onToggleSave}
                onClick={onSelectAccommodation}
                onStartVisit={onStartVisit}
                onStartBooking={onStartBooking}
              />
            ))}
          </section>
        ) : (
          <SplitMapView
            accommodations={accommodations}
            savedIds={savedIds}
            onToggleSave={onToggleSave}
            onSelectAccommodation={onSelectAccommodation}
            onStartVisit={onStartVisit}
            onStartBooking={onStartBooking}
          />
        )}
      </div>
    </main>
  );
}
