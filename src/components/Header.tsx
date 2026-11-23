import { Bell, LogOut } from "lucide-react";
import type { GuestUser } from "../types/guest";

interface HeaderProps {
  user: GuestUser;
  onLogout: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
  const userName = user.name || user.nome || "Armando Mondlane";
  const userInitials =
    userName
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AM";

  return (
    <header className="main-header sticky top-0 z-40 bg-[#0F141C]/95 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center justify-between shadow-md">
      {/* Brand logo & tagline */}
      <div className="brand-wrapper flex items-center gap-3 shrink-0">
        <div className="brand-logo-icon w-9 h-9 rounded-lg bg-gradient-to-br from-[#D95A1A] to-[#BF4C12] flex items-center justify-center font-['Bebas_Neue'] text-2xl text-white font-bold shadow-md shadow-[#D95A1A]/30 shrink-0">
          K
        </div>
        <div>
          <div className="brand-name font-['Bebas_Neue'] text-2xl tracking-wider text-white leading-none">
            KENNET<span className="text-[#D95A1A]">APP</span>
          </div>
          <div className="brand-tagline text-[9px] uppercase font-semibold text-[#C99868] tracking-widest leading-none mt-1 hidden sm:block">
            Hóspedes & Estadias • Moçambique
          </div>
        </div>
      </div>

      {/* Header Right: Client Code, Notification Bell, User Badge & Logout */}
      <div className="header-right flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Client Code Pill */}
        {user.clientCode && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[11px] font-semibold">{user.clientCode}</span>
          </div>
        )}

        {/* Notification Bell */}
        <button
          type="button"
          className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Notificações"
          title="Notificações Kennet"
        >
          <Bell className="w-4 h-4" />
        </button>

        {/* User Badge */}
        <div className="user-badge flex items-center gap-2">
          <div className="user-avatar w-8 h-8 rounded-full bg-[#18202A] border-2 border-[#D95A1A] flex items-center justify-center font-bold text-white text-xs shrink-0">
            {userInitials}
          </div>
          <div className="hidden lg:block text-left text-xs leading-tight">
            <strong className="block text-white truncate max-w-[170px]">
              {userName}
            </strong>
            <span className="text-[10px] text-emerald-400 font-semibold block">
              Online
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          className="btn-logout bg-white/5 hover:bg-red-950/40 border border-white/15 hover:border-red-500/50 text-neutral-300 hover:text-red-300 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Terminar Sessão Kennet"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}
