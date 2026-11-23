import { Star, MapPin, Users, Bed, Droplets, Zap } from "lucide-react";
import type { Accommodation } from "../types/guest";

export interface AccommodationCardProps {
  accommodation: Accommodation;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onClick: (acc: Accommodation) => void;
  onStartVisit?: (acc: Accommodation) => void;
  onStartBooking?: (acc: Accommodation) => void;
}

export default function AccommodationCard({
  accommodation,
  onClick,
  onStartVisit,
  onStartBooking,
}: AccommodationCardProps) {
  const isRental = accommodation.isHouseRental;
  const priceUnitText = isRental ? "por mês" : "por noite";
  const priceSubUnitText = isRental ? "(contrato)" : "/ quarto";
  const actionBtnText = isRental ? "Arrendar" : "Reservar";

  return (
    <article
      className={`bg-white rounded-[18px] border overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group relative h-full ${
        isRental ? "border-t-[3px] border-t-[#D95A1A] border-slate-200" : "border-slate-200"
      }`}
      onClick={() => onClick(accommodation)}
    >
      {/* Cover Image + Badges */}
      <div className="relative h-[210px] sm:h-[220px] overflow-hidden bg-slate-100 shrink-0">
        <img
          src={accommodation.image}
          alt={accommodation.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top Badges (Left Category, Right Rating) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold pointer-events-auto ${
              isRental
                ? "bg-[#D95A1A] text-white shadow-md font-extrabold"
                : "bg-[#0F141C]/85 backdrop-blur-md text-white border border-white/10"
            }`}
          >
            {isRental ? `🏡 ${accommodation.categoryLabel}` : accommodation.categoryLabel}
          </span>

          <span className="bg-white text-slate-800 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1 border border-slate-100 pointer-events-auto">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{accommodation.rating}</span>
            <span className="text-slate-400 text-[11px] font-normal">({accommodation.reviewsCount})</span>
          </span>
        </div>

        {/* ⚡ Generator Badge at Bottom Left of Image */}
        {accommodation.hasGenerator && (
          <span className="absolute bottom-3 left-3 bg-white text-[#9A3412] border border-[#FFD4BC] px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <Zap className="w-3.5 h-3.5 text-[#D95A1A]" />
            <span>Gerador 24/7 Garantido</span>
          </span>
        )}
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
            <span className="truncate">
              {accommodation.city}, {accommodation.province.replace(/_/g, " ")}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base sm:text-lg text-slate-900 leading-snug line-clamp-1 group-hover:text-[#D95A1A] transition-colors mb-2">
            {accommodation.title}
          </h3>

          {/* Specs Strip */}
          <div className="flex items-center gap-2.5 py-2 border-y border-slate-100 text-xs text-slate-600 mb-2.5 flex-wrap">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              {accommodation.specs.guests} {isRental ? "Pessoas" : "Hóspedes"}
            </span>
            <span className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5 text-slate-400" />
              {accommodation.specs.beds} Quartos
            </span>
            <span className="flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-slate-400" />
              {accommodation.specs.baths} WC
            </span>
            <span className="flex items-center gap-1">📐 {accommodation.specs.size}</span>
          </div>

          {/* Rental Info Banner (Mobília & Caução) */}
          {isRental && (
            <div className="text-xs bg-[#FFFBEB] text-[#92400E] px-3 py-1.5 rounded-lg mb-2.5 font-semibold flex items-center justify-between border border-[#FDE68A]">
              <span>🔑 Mobília: {accommodation.furnishing || "Totalmente Mobilada"}</span>
              <span>
                📋 Caução:{" "}
                {accommodation.depositRequired
                  ? `${accommodation.depositRequired.toLocaleString("pt-MZ")} MT`
                  : "Sem Caução"}
              </span>
            </div>
          )}

          {/* Amenities Tags */}
          <div className="flex items-center gap-1.5 flex-wrap mb-3">
            {accommodation.amenities.slice(0, 3).map((a, i) => (
              <span
                key={i}
                className="px-2.5 py-0.5 rounded-md bg-slate-50 text-slate-700 text-[11px] font-medium border border-slate-200/70"
              >
                {a}
              </span>
            ))}
            {accommodation.amenities.length > 3 && (
              <span className="px-1.5 py-0.5 rounded-md bg-slate-50 text-slate-500 text-[11px] font-semibold border border-slate-200/70">
                +{accommodation.amenities.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Card Footer: Price + Action Buttons (Wrapped & Protected from Clipping) */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap items-end justify-between gap-2">
          {/* Price Box */}
          <div className="flex flex-col min-w-0 pr-1">
            <div className="font-['Bebas_Neue'] text-2xl text-[#D95A1A] leading-none whitespace-nowrap">
              {accommodation.price.toLocaleString("pt-MZ")}{" "}
              <span className="text-sm font-sans font-bold">MT</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
              <span>{priceUnitText}</span>
              <span className="block text-[10px] text-slate-400">{priceSubUnitText}</span>
            </div>
          </div>

          {/* Buttons Strip */}
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClick(accommodation);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs whitespace-nowrap"
            >
              Ver Detalhes
            </button>

            {isRental && onStartVisit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStartVisit(accommodation);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs flex items-center gap-1 whitespace-nowrap"
                title="Agendar Visita ao Imóvel"
              >
                <span>📅</span>
                <span>Visitar</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onStartBooking) {
                  onStartBooking(accommodation);
                } else {
                  onClick(accommodation);
                }
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#D95A1A] hover:bg-[#BF4C12] text-white text-xs font-bold shadow-sm shadow-[#D95A1A]/30 transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
            >
              {actionBtnText}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
