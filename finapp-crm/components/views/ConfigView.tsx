"use client";

import { useState } from "react";
import { Download, Upload, Trash2, Lock, User, Database, Info } from "lucide-react";

export default function ConfigView() {
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [nome, setNome] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const auth = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("finapp_auth") || "{}") : {};

  const exportar = () => {
    const data: Record<string, any> = {};
    Object.keys(localStorage)
      .filter((k) => k.startsWith("finapp_") && k !== "finapp_session")
      .forEach((k) => {
        try {
          data[k] = JSON.parse(localStorage.getItem(k) || "null");
        } catch {
          data[k] = localStorage.getItem(k);
        }
      });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const date = new Date().toISOString().split("T")[0];
    a.download = `finapp-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSuccess("Backup exportado com sucesso!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const importar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !confirm(
        "Isto vai SOBRESCREVER todos os seus dados atuais. Recomendamos exportar um backup antes. Continuar?"
      )
    )
      return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        Object.entries(data).forEach(([k, v]) => {
          if (k.startsWith("finapp_")) {
            localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
          }
        });
        setSuccess("Dados importados! Recarregando...");
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        setError("Arquivo inválido");
        setTimeout(() => setError(""), 3000);
      }
    };
    reader.readAsText(file);
  };

  const apagarTudo = () => {
    const conf = prompt('Para apagar TUDO, digite "APAGAR" (em maiúsculas):');
    if (conf === "APAGAR") {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("finapp_"))
        .forEach((k) => localStorage.removeItem(k));
      window.location.reload();
    }
  };

  const sairSessao = () => {
    if (confirm("Sair? Você precisará digitar o PIN novamente.")) {
      localStorage.removeItem("finapp_session");
      window.location.reload();
    }
  };

  const trocarPin = () => {
    if (pin.length < 4) {
      setError("PIN precisa ter pelo menos 4 dígitos");
      return;
    }
    if (pin !== confirmPin) {
      setError("Os PINs não coincidem");
      return;
    }
    const novoAuth = { ...auth, pin, nome: nome || auth.nome };
    localStorage.setItem("finapp_auth", JSON.stringify(novoAuth));
    setSuccess("PIN atualizado!");
    setPin("");
    setConfirmPin("");
    setNome("");
    setShowPin(false);
    setTimeout(() => {
      setSuccess("");
      window.location.reload();
    }, 1500);
  };

  // Estatísticas
  const stats = {
    contas: JSON.parse(localStorage.getItem("finapp_contas") || "[]").length,
    cartoes: JSON.parse(localStorage.getItem("finapp_cartoes") || "[]").length,
    transacoes: JSON.parse(localStorage.getItem("finapp_transacoes") || "[]").length,
    dividas: JSON.parse(localStorage.getItem("finapp_dividas") || "[]").length,
    clientes: JSON.parse(localStorage.getItem("finapp_clientes") || "[]").length,
    tarefas: JSON.parse(localStorage.getItem("finapp_tarefas") || "[]").length,
    notas: JSON.parse(localStorage.getItem("finapp_notas") || "[]").length,
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold font-display">Configurações</h1>
        <p className="text-gray-400 mt-1">Gerencie sua conta e seus dados</p>
      </div>

      {success && (
        <div className="card p-4 bg-green-500/10 border-green-500/30 text-green-400 text-sm">
          ✓ {success}
        </div>
      )}
      {error && (
        <div className="card p-4 bg-red-500/10 border-red-500/30 text-red-400 text-sm">⚠ {error}</div>
      )}

      {/* Perfil */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-accent-primary" />
          <h2 className="text-lg font-bold font-display">Perfil</h2>
        </div>
        <div className="flex items-center gap-4 p-4 bg-bg-elevated/50 rounded-xl">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-tertiary flex items-center justify-center font-bold text-white text-xl">
            {(auth.nome || "?").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="font-semibold">{auth.nome || "—"}</div>
            <div className="text-xs text-gray-500">
              Conta criada em{" "}
              {auth.criadoEm ? new Date(auth.criadoEm).toLocaleDateString("pt-BR") : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Segurança */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-accent-primary" />
          <h2 className="text-lg font-bold font-display">Segurança</h2>
        </div>
        {!showPin ? (
          <div className="space-y-2">
            <button
              onClick={() => setShowPin(true)}
              className="btn-secondary w-full justify-start flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              Trocar PIN ou nome
            </button>
            <button
              onClick={sairSessao}
              className="btn-secondary w-full justify-start flex items-center gap-2"
            >
              Sair (bloquear app)
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Nome (opcional)</label>
              <input
                className="input"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder={auth.nome || "Seu nome"}
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Novo PIN</label>
              <input
                type="password"
                inputMode="numeric"
                className="input text-center text-2xl tracking-[0.5em]"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                placeholder="••••"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Confirme</label>
              <input
                type="password"
                inputMode="numeric"
                className="input text-center text-2xl tracking-[0.5em]"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                placeholder="••••"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowPin(false);
                  setPin("");
                  setConfirmPin("");
                  setNome("");
                  setError("");
                }}
                className="btn-secondary flex-1"
              >
                Cancelar
              </button>
              <button onClick={trocarPin} className="btn-primary flex-1">
                Atualizar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Backup e dados */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Database className="w-5 h-5 text-accent-primary" />
          <h2 className="text-lg font-bold font-display">Backup e Dados</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
          <StatMini label="Contas" value={stats.contas} />
          <StatMini label="Cartões" value={stats.cartoes} />
          <StatMini label="Transações" value={stats.transacoes} />
          <StatMini label="Dívidas" value={stats.dividas} />
          <StatMini label="Clientes" value={stats.clientes} />
          <StatMini label="Tarefas" value={stats.tarefas} />
          <StatMini label="Notas" value={stats.notas} />
        </div>

        <div className="space-y-2">
          <button
            onClick={exportar}
            className="btn-secondary w-full justify-start flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar backup (JSON)
          </button>
          <label className="btn-secondary w-full justify-start flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            Importar backup
            <input type="file" accept=".json" onChange={importar} className="hidden" />
          </label>
          <button
            onClick={apagarTudo}
            className="w-full justify-start flex items-center gap-2 py-3 px-6 rounded-xl text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all font-medium"
          >
            <Trash2 className="w-4 h-4" />
            Apagar todos os dados
          </button>
        </div>
      </div>

      {/* Sobre */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-accent-primary" />
          <h2 className="text-lg font-bold font-display">Sobre</h2>
        </div>
        <div className="space-y-2 text-sm text-gray-400">
          <div className="flex justify-between">
            <span>Versão</span>
            <span className="text-white font-mono">Beta 1.0</span>
          </div>
          <div className="flex justify-between">
            <span>Armazenamento</span>
            <span className="text-white">Local (apenas neste dispositivo)</span>
          </div>
          <div className="flex justify-between">
            <span>Privacidade</span>
            <span className="text-accent-success">🔒 Seus dados nunca saem do seu navegador</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4 leading-relaxed">
          Esse app salva tudo no <strong>localStorage</strong> do seu navegador. Para não perder dados,
          exporte backups periodicamente. Se você limpar o cache ou trocar de dispositivo, será
          necessário importar o backup.
        </p>
      </div>
    </div>
  );
}

function StatMini({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-bg-elevated/50 rounded-lg p-3 text-center">
      <div className="text-2xl font-bold font-display">{value}</div>
      <div className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">{label}</div>
    </div>
  );
}
