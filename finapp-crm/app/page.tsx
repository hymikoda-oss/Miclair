"use client";

import { useState, useEffect } from "react";
import PinGate from "@/components/PinGate";
import Sidebar, { View } from "@/components/Sidebar";
import DashboardView from "@/components/views/DashboardView";
import CartoesView from "@/components/views/CartoesView";
import TransacoesView from "@/components/views/TransacoesView";
import DividasView from "@/components/views/DividasView";
import AnalyticsView from "@/components/views/AnalyticsView";
import ClientesView from "@/components/views/ClientesView";
import TarefasView from "@/components/views/TarefasView";
import NotasView from "@/components/views/NotasView";
import ConfigView from "@/components/views/ConfigView";

export default function Home() {
  const [unlocked, setUnlocked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    setMounted(true);
    const session = localStorage.getItem("finapp_session");
    const auth = localStorage.getItem("finapp_auth");
    if (session === "true" && auth) {
      setUnlocked(true);
      try {
        setUserName(JSON.parse(auth).nome || "");
      } catch {}
    }
  }, []);

  // Atualiza userName quando desbloqueia
  useEffect(() => {
    if (unlocked) {
      try {
        const auth = JSON.parse(localStorage.getItem("finapp_auth") || "{}");
        setUserName(auth.nome || "");
      } catch {}
    }
  }, [unlocked]);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-accent-primary/30 border-t-accent-primary animate-spin" />
      </div>
    );
  }

  if (!unlocked) {
    return <PinGate onUnlock={() => setUnlocked(true)} />;
  }

  const renderView = () => {
    switch (view) {
      case "dashboard":
        return <DashboardView />;
      case "cartoes":
        return <CartoesView />;
      case "transacoes":
        return <TransacoesView />;
      case "dividas":
        return <DividasView />;
      case "analytics":
        return <AnalyticsView />;
      case "clientes":
        return <ClientesView />;
      case "tarefas":
        return <TarefasView />;
      case "notas":
        return <NotasView />;
      case "config":
        return <ConfigView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar current={view} onChange={setView} userName={userName} />
      <main className="flex-1 px-5 py-8 lg:px-10 lg:py-10 max-w-full overflow-x-hidden pt-20 lg:pt-10">
        {renderView()}
      </main>
    </div>
  );
}
