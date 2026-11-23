import { useState, useEffect } from "react";
import {
  X,
  Star,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Users,
  Bed,
  Bath,
  Maximize2,
  Zap,
  Droplets,
} from "lucide-react";
import type { Accommodation } from "../types/guest";

interface AccommodationModalProps {
  accommodation: Accommodation | null;
  onClose: () => void;
  onStartBooking: (acc: Accommodation) => void;
  onStartVisit?: (acc: Accommodation) => void;
}

export default function AccommodationModal({
  accommodation,
  onClose,
  onStartBooking,
  onStartVisit,
}: AccommodationModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Lock background body scroll when modal is open
  useEffect(() => {
    if (!accommodation) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [accommodation]);

  if (!accommodation) return null;

  const photos = accommodation.gallery?.length ? accommodation.gallery : [accommodation.image];
  const isRental = accommodation.isHouseRental;
  const priceUnitText = isRental ? "/ mês (contrato)" : "/ noite";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative bg-white text-slate-900 border border-slate-200 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-4.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div className="min-w-0 pr-4">
            <h3 className="font-bold text-lg sm:text-xl text-slate-900 truncate font-['Outfit']">
              {accommodation.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
              <span>
                {accommodation.city}, {accommodation.province.replace(/_/g, " ")} • {accommodation.address}
              </span>
            </p>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shrink-0"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body (Smooth & Full Scroll) */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-6"
          style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
        >
          {/* Gallery Carousel & Thumbnails */}
          <div className="space-y-2.5">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
              <img
                src={photos[activePhotoIndex]}
                alt={accommodation.title}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${
                    isRental ? "bg-[#D95A1A] text-white" : "bg-[#0F141C]/85 text-white backdrop-blur-sm"
                  }`}
                >
                  {isRental ? `🏡 ${accommodation.categoryLabel}` : accommodation.categoryLabel}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <span className="bg-white/95 backdrop-blur-md text-slate-800 px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1 border border-slate-100">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{accommodation.rating}</span>
                  <span className="text-slate-400 font-normal">({accommodation.reviewsCount})</span>
                </span>
              </div>
            </div>

            {/* Thumbnails list */}
            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {photos.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`relative w-16 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activePhotoIndex === idx
                        ? "border-[#D95A1A] scale-105 shadow-sm"
                        : "border-slate-200 opacity-60 hover:opacity-100"
                    }`}
                    onClick={() => setActivePhotoIndex(idx)}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Badges Strip */}
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#8F370B] border border-orange-200">
              <Zap className="w-3.5 h-3.5 text-[#D95A1A]" />
              <span>Gerador de Emergência 24/7</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Droplets className="w-3.5 h-3.5 text-emerald-600" />
              <span>Água Tratada Ininterrupta</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              <span>Senhorio Verificado (KYC)</span>
            </span>
          </div>

          {/* Ficha de Arrendamento Habitacional Kennet (For House Rentals) */}
          {isRental && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 sm:p-5 text-amber-950 space-y-3">
              <h4 className="text-sm font-bold text-[#92400E] flex items-center gap-1.5">
                <span>📋</span>
                <span>Ficha de Arrendamento Habitacional Kennet</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs leading-relaxed">
                <div>
                  <span className="text-amber-800 block">Tipologia:</span>
                  <strong className="text-slate-900">{accommodation.typology || "Moradia T4"}</strong>
                </div>
                <div>
                  <span className="text-amber-800 block">Estado da Mobília:</span>
                  <strong className="text-slate-900">{accommodation.furnishing || "Totalmente Mobilada"}</strong>
                </div>
                <div>
                  <span className="text-amber-800 block">Depósito / Caução:</span>
                  <strong className="text-slate-900">
                    {accommodation.depositRequired ? `${accommodation.depositRequired.toLocaleString("pt-MZ")} MT (1 mês)` : "Sem caução"}
                  </strong>
                </div>
                <div>
                  <span className="text-amber-800 block">Contrato Mínimo:</span>
                  <strong className="text-slate-900">{accommodation.contractMinMonths || 6} meses</strong>
                </div>
                <div>
                  <span className="text-amber-800 block">Vistoria Prévia:</span>
                  <strong className="text-slate-900">Agendamento presencial online</strong>
                </div>
                <div>
                  <span className="text-amber-800 block">Contrato Digital:</span>
                  <strong className="text-slate-900">Minuta padrão Moçambique</strong>
                </div>
              </div>
            </div>
          )}

          {/* Sobre o Imóvel */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Sobre {isRental ? "o Imóvel" : "a Acomodação"}
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {accommodation.description}
            </p>
          </div>

          {/* Ficha Técnica & Capacidade */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Ficha Técnica & Capacidade
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <Users className="w-5 h-5 text-[#D95A1A] shrink-0" />
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    {accommodation.specs.guests} {isRental ? "Ocupantes" : "Hóspedes"}
                  </div>
                  <div className="text-slate-400 text-[10px]">Capacidade máxima</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <Bed className="w-5 h-5 text-[#D95A1A] shrink-0" />
                <div>
                  <div className="font-bold text-slate-900 text-sm">{accommodation.specs.beds} Quartos</div>
                  <div className="text-slate-400 text-[10px]">Suítes climatizadas</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <Bath className="w-5 h-5 text-[#D95A1A] shrink-0" />
                <div>
                  <div className="font-bold text-slate-900 text-sm">{accommodation.specs.baths} WCs</div>
                  <div className="text-slate-400 text-[10px]">Com água quente</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <Maximize2 className="w-5 h-5 text-[#D95A1A] shrink-0" />
                <div>
                  <div className="font-bold text-slate-900 text-sm">{accommodation.specs.size}</div>
                  <div className="text-slate-400 text-[10px]">Área privativa</div>
                </div>
              </div>
            </div>
          </div>

          {/* Comodidades & Segurança */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                🛡️ Comodidades & Segurança
              </h4>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                ✓ Verificado Kennet
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
              {accommodation.amenities.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-[#D95A1A]/40 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#D95A1A] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold block truncate">{item}</span>
                    <span className="text-[10px] text-emerald-600 block">✓ Incluso & Garantido</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Host / Senhorio Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#D95A1A] text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                {accommodation.hostName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm block">{accommodation.hostName}</span>
                <span className="text-xs text-emerald-600 block">
                  ✓ {isRental ? "Senhorio" : "Proprietário"} Verificado por BI & NUIT (Kennet KYC)
                </span>
              </div>
            </div>
            {isRental && onStartVisit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartVisit(accommodation);
                }}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs self-end sm:self-center"
              >
                📅 Agendar Visita
              </button>
            )}
          </div>
        </div>

        {/* Modal Footer (Always accessible, never blocks scroll) */}
        <div className="px-5 py-4 sm:px-6 sm:py-4.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-xs text-slate-500 block">Preço</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-bold text-[#D95A1A] font-['Bebas_Neue'] leading-none">
                {accommodation.price.toLocaleString("pt-MZ")} MT
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {priceUnitText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isRental && onStartVisit && (
              <button
                type="button"
                className="hidden sm:inline-flex py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-xs transition-all"
                onClick={() => {
                  onClose();
                  onStartVisit(accommodation);
                }}
              >
                📅 Agendar Visita
              </button>
            )}
            <button
              type="button"
              className="py-3 px-6 rounded-xl bg-[#D95A1A] hover:bg-[#BF4C12] text-white font-bold text-sm shadow-md shadow-[#D95A1A]/30 transition-all hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => {
                onClose();
                onStartBooking(accommodation);
              }}
            >
              {isRental ? "📝 Solicitar Arrendamento" : "Prosseguir para Reserva"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
