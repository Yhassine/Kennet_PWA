import { CalendarCheck, CheckCircle2, Clock, MapPin, Receipt, Compass } from "lucide-react";
import type { Booking } from "../types/guest";

interface BookingsViewProps {
  bookings: Booking[];
  onGoToExplore: () => void;
}

export default function BookingsView({ bookings, onGoToExplore }: BookingsViewProps) {
  return (
    <div className="px-4 py-8 max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-['Outfit'] flex items-center gap-2.5">
          <CalendarCheck className="w-7 h-7 text-[#D95A1A]" />
          <span>Minhas Reservas & Visitas</span>
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Acompanhe o estado das suas propostas de arrendamento, diárias e visitas agendadas em Moçambique.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center mx-auto text-[#D95A1A]">
            <CalendarCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Sem reservas ativas</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Ainda não realizou nenhuma reserva de estadia ou agendamento de visita em Moçambique.
          </p>
          <button
            type="button"
            className="mx-auto flex max-w-xs items-center justify-center gap-2 rounded-xl bg-[#D95A1A] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#D95A1A]/20 transition-all hover:bg-[#B8430E]"
            onClick={onGoToExplore}
          >
            <Compass className="w-4 h-4" />
            <span>Encontrar Acomodação</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex gap-4 items-start shadow-sm hover:shadow-md transition-all"
            >
              <img
                src={b.accommodationImage}
                alt=""
                className="w-20 h-20 sm:w-28 sm:h-28 object-cover rounded-xl shrink-0 border border-slate-100"
              />

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D95A1A] bg-orange-50 border border-orange-100 px-2 py-0.5 rounded">
                    {b.type === "visita"
                      ? "Visita Presencial"
                      : b.type === "arrendamento"
                      ? "Arrendamento Mensal"
                      : "Diária de Pensão"}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Confirmada</span>
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-base truncate">{b.accommodationTitle}</h4>

                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-[#D95A1A] shrink-0" />
                  <span>
                    {b.city}, {b.province.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-700 pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Data: <strong>{b.startDate}</strong>
                  </span>
                </div>

                {b.totalPriceMZN > 0 && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Pago via {b.paymentMethod === "mpesa" ? "M-Pesa" : "e-Mola"}</span>
                    </div>
                    <span className="font-extrabold text-[#D95A1A] text-base font-['Bebas_Neue']">
                      {b.totalPriceMZN.toLocaleString("pt-MZ")} MT
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
