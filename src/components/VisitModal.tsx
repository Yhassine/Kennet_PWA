import { useState, type FormEvent } from "react";
import { X, Calendar, Clock, MapPin, CheckCircle2 } from "lucide-react";
import type { Accommodation, Booking, GuestUser } from "../types/guest";

interface VisitModalProps {
  accommodation: Accommodation | null;
  user: GuestUser;
  onClose: () => void;
  onConfirmVisit: (booking: Booking) => void;
}

export default function VisitModal({
  accommodation,
  user,
  onClose,
  onConfirmVisit,
}: VisitModalProps) {
  const [visitDate, setVisitDate] = useState("2026-11-25");
  const [visitTime, setVisitTime] = useState("11:00");
  const [notes, setNotes] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  if (!accommodation) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newBooking: Booking = {
      id: `VIS-${Date.now().toString().slice(-5)}`,
      accommodationId: accommodation.id,
      accommodationTitle: accommodation.title,
      accommodationImage: accommodation.image,
      city: accommodation.city,
      province: accommodation.province,
      startDate: visitDate,
      endDate: visitDate,
      type: "visita",
      totalPriceMZN: 0,
      status: "confirmado",
      paymentMethod: "mpesa",
      clientCode: user.clientCode,
      createdAt: new Date().toISOString(),
    };

    setIsSuccess(true);
    setTimeout(() => {
      onConfirmVisit(newBooking);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-[520px] bg-[#121316] border border-white/15 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#D95A1A]" />
            <h3 className="font-bold text-white text-base">Agendar Visita Presencial ao Imóvel</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-xl font-bold text-white">Visita Agendada com Sucesso!</h4>
            <p className="text-sm text-neutral-300">
              O senhorio foi notificado e entrará em contacto para confirmar o ponto de encontro.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Property details pill */}
            <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-1">
              <strong className="text-[#D95A1A] block font-semibold text-sm">
                {accommodation.title}
              </strong>
              <div className="text-xs text-neutral-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{accommodation.address || `${accommodation.city}, ${accommodation.province}`}</span>
              </div>
            </div>

            {/* Date input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 block">
                Data Preferida para a Visita
              </label>
              <input
                type="date"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D95A1A]"
              />
            </div>

            {/* Time select */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 block">
                Horário Preferido
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="w-full bg-[#18202A] border border-white/15 rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D95A1A]"
                >
                  <option value="09:00">Manhã — 09:00</option>
                  <option value="11:00">Manhã — 11:00</option>
                  <option value="14:30">Tarde — 14:30</option>
                  <option value="16:30">Fim de Tarde — 16:30</option>
                </select>
              </div>
            </div>

            {/* Notes textarea */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300 block">
                Notas ou Perguntas para o Senhorio
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Gostaria de saber se a taxa de condomínio já está incluída no valor da renda."
                className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D95A1A] resize-none"
              />
            </div>

            <div className="text-xs text-neutral-400 bg-white/5 p-3 rounded-lg border border-white/10">
              ℹ️ O agendamento de visita é <strong>100% gratuito</strong>. O senhorio confirmará o ponto de encontro.
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#D95A1A] hover:bg-[#BF4C12] shadow-lg shadow-[#D95A1A]/30 transition-all"
              >
                Confirmar Agendamento
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
