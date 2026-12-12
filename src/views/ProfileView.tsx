import { useState } from "react";
import { User, Phone, ShieldCheck, LogOut, Sparkles, MapPin, ExternalLink, KeyRound } from "lucide-react";
import type { GuestUser } from "../types/guest";
import ChangePasswordModal from "../components/ChangePasswordModal";

interface ProfileViewProps {
  user: GuestUser;
  onLogout: () => void;
}

export default function ProfileView({ user, onLogout }: ProfileViewProps) {
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  return (
    <div className="px-4 py-8 max-w-2xl mx-auto space-y-6">
      {/* User Hero Card */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D95A1A]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#D95A1A] to-[#B8430E] flex items-center justify-center font-bold text-white text-2xl shadow-lg shadow-[#D95A1A]/30 shrink-0">
            {user.avatar || "AM"}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-['Outfit'] truncate">
                {user.name}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verificado</span>
              </span>
            </div>

            <p className="text-xs text-slate-500">@{user.username}</p>

            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-xs font-mono text-slate-800 border border-orange-100">
              <Sparkles className="w-3.5 h-3.5 text-[#D95A1A]" />
              <span>
                Código Kennet: <strong>{user.clientCode}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Info Details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Dados da Conta de Hóspede
        </h4>

        <div className="flex items-center justify-between py-2.5 border-b border-slate-100 text-sm">
          <span className="text-slate-500 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#D95A1A]" />
            <span>Telemóvel Nacional (+258)</span>
          </span>
          <span className="font-semibold text-slate-900">+258 {user.cell}</span>
        </div>

        <div className="flex items-center justify-between py-2.5 border-b border-slate-100 text-sm">
          <span className="text-slate-500 flex items-center gap-2">
            <User className="w-4 h-4 text-[#D95A1A]" />
            <span>Perfil</span>
          </span>
          <span className="font-semibold text-slate-900">Hóspede / Inquilino</span>
        </div>

        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="text-slate-500 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#D95A1A]" />
            <span>País de Operação</span>
          </span>
          <span className="font-semibold text-slate-900">Moçambique (MZ)</span>
        </div>
      </div>

      {/* Segurança da Conta */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#D95A1A]" />
            <span>Segurança da Conta</span>
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Altere a sua palavra-passe regularmente para manter a conta protegida.
          </p>
        </div>
        <button
          type="button"
          id="guest-open-change-password-btn"
          onClick={() => setIsChangePasswordOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white shrink-0 transition-colors cursor-pointer"
        >
          Alterar palavra-passe
        </button>
      </div>

      {/* Portal Senhorios Banner */}
      <div className="bg-gradient-to-r from-[#0F141C] to-[#18202A] text-white rounded-2xl p-5 shadow-md flex items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-white text-sm sm:text-base">É Proprietário ou Senhorio?</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Aceda ao Portal Web Kennet para cadastrar vivendas e gerir diárias em Moçambique.
          </p>
        </div>
        <a
          href={import.meta.env.VITE_PORTAL_URL || "http://localhost:5173"}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 rounded-xl bg-[#D95A1A] hover:bg-[#BF4C12] text-xs font-bold text-white shadow-md shadow-[#D95A1A]/30 flex items-center gap-1.5 shrink-0 transition-all"
        >
          <span>Aceder</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Logout Button */}
      <button
        type="button"
        className="w-full py-3 px-4 rounded-xl bg-red-50 border border-red-200 text-red-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
        onClick={onLogout}
      >
        <LogOut className="w-4 h-4" />
        <span>Terminar Sessão</span>
      </button>

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        phoneCell={user.cell}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
}
