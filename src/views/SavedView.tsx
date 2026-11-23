import { Heart, Compass } from "lucide-react";
import AccommodationCard from "../components/AccommodationCard";
import type { Accommodation } from "../types/guest";

interface SavedViewProps {
  accommodations: Accommodation[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectAccommodation: (acc: Accommodation) => void;
  onGoToExplore: () => void;
}

export default function SavedView({
  accommodations,
  savedIds,
  onToggleSave,
  onSelectAccommodation,
  onGoToExplore,
}: SavedViewProps) {
  const savedAccommodations = accommodations.filter((acc) => savedIds.includes(acc.id));

  return (
    <div className="px-4 py-8 max-w-6xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-['Outfit'] flex items-center gap-2.5">
          <Heart className="w-7 h-7 text-red-500 fill-red-500" />
          <span>Acomodações Salvas</span>
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Lista de vivendas, pensões e quartos que guardou para comparar ou arrendar mais tarde em Moçambique.
        </p>
      </div>

      {savedAccommodations.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto text-red-400">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Nenhum imóvel salvo</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Toque no ícone de coração em qualquer anúncio para adicioná-lo aos seus favoritos.
          </p>
          <button
            type="button"
            className="mx-auto flex max-w-xs items-center justify-center gap-2 rounded-xl bg-[#D95A1A] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#D95A1A]/20 transition-all hover:bg-[#B8430E]"
            onClick={onGoToExplore}
          >
            <Compass className="w-4 h-4" />
            <span>Explorar Imóveis</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedAccommodations.map((acc) => (
            <AccommodationCard
              key={acc.id}
              accommodation={acc}
              isSaved={true}
              onToggleSave={onToggleSave}
              onClick={onSelectAccommodation}
            />
          ))}
        </div>
      )}
    </div>
  );
}
