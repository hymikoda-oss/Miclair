"use client";

import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  AlertCircle,
  BarChart3,
  Users,
  CheckSquare,
  StickyNote,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export type View =
  | "dashboard"
  | "cartoes"
  | "transacoes"
  | "dividas"
  | "analytics"
  | "clientes"
  | "tarefas"
  | "notas"
  | "config";

interface Props {
  current: View;
  onChange: (v: View) => void;
  userName: string;
}

const items: { id: View; label: string; icon: typeof LayoutDashboard; section: string; color: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Finanças", color: "text-accent-primary" },
  { id: "cartoes", label: "Cartões", icon: CreditCard, section: "Finanças", color: "text-accent-primary" },
  { id: "transacoes", label: "Transações", icon: Receipt, section: "Finanças", color: "text-accent-primary" },
  { id: "dividas", label: "Dívidas Fixas", icon: AlertCircle, section: "Finanças", color: "text-accent-primary" },
  { id: "analytics", label: "Analytics", icon: BarChart3, section: "Finanças", color: "text-accent-primary" },
  { id: "clientes", label: "Clientes", icon: Users, section: "Agência", color: "text-accent-tertiary" },
  { id: "tarefas", label: "Tarefas", icon: CheckSquare, section: "Agência", color: "text-accent-tertiary" },
  { id: "notas", label: "Notas", icon: StickyNote, section: "Agência", color: "text-accent-tertiary" },
  { id: "config", label: "Configurações", icon: Settings, section: "Conta", color: "text-gray-400" },
];

export default function Sidebar({ current, onChange, userName }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sections = Array.from(new Set(items.map((i) => i.section)));

  const NavContent = () => (
    <>
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-accent-tertiary flex items-center justify-center font-bold text-white text-lg">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-xs text-gray-500">Olá,</div>
            <div className="font-semibold text-white">{userName}</div>
          </div>
        </div>
      </div>

      <nav className="px-3 flex-1 overflow-y-auto">
        {sections.map((section) => (
          <div key={section} className="mb-6">
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-500">
              {section}
            </div>
            {items
              .filter((i) => i.section === section)
              .map((item) => {
                const Icon = item.icon;
                const active = current === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onChange(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all text-sm ${
                      active
                        ? "bg-gradient-to-r from-accent-primary/20 to-transparent text-white border border-accent-primary/30"
                        : "text-gray-400 hover:bg-white/5 hover:text-white border border-transparent"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? item.color : ""}`} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
          </div>
        ))}
      </nav>

      <div className="p-6 text-[10px] text-gray-600 text-center border-t border-bg-border">
        Beta 1.0 · 🔒 Local
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 w-10 h-10 rounded-xl bg-bg-card border border-bg-border flex items-center justify-center"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-bg-card border-r border-bg-border z-50 flex flex-col transition-transform ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
        <NavContent />
      </aside>
    </>
  );
}
