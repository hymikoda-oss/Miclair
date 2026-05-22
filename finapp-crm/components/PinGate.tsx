"use client";

import { useState, useEffect } from "react";
import { Lock, Sparkles } from "lucide-react";

interface Props {
  onUnlock: () => void;
}

export default function PinGate({ onUnlock }: Props) {
  const [mode, setMode] = useState<"loading" | "create" | "enter">("loading");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [nome, setNome] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("finapp_auth");
    setMode(stored ? "enter" : "create");
  }, []);

  const handleCreate = () => {
    if (pin.length < 4) {
      setError("PIN precisa ter pelo menos 4 dígitos");
      return;
    }
    if (pin !== confirmPin) {
      setError("Os PINs não coincidem");
      return;
    }
    if (!nome.trim()) {
      setError("Digite seu nome");
      return;
    }
    localStorage.setItem(
      "finapp_auth",
      JSON.stringify({ pin, nome: nome.trim(), criadoEm: new Date().toISOString() })
    );
    localStorage.setItem("finapp_session", "true");
    onUnlock();
  };

  const handleEnter = () => {
    const stored = localStorage.getItem("finapp_auth");
    if (!stored) return;
    const data = JSON.parse(stored);
    if (data.pin === pin) {
      localStorage.setItem("finapp_session", "true");
      onUnlock();
    } else {
      setError("PIN incorreto");
      setPin("");
    }
  };

  if (mode === "loading") return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card card-elevated w-full max-w-md p-8 animate-scaleIn">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-tertiary flex items-center justify-center animate-pulse-glow">
            {mode === "create" ? (
              <Sparkles className="w-8 h-8 text-white" />
            ) : (
              <Lock className="w-8 h-8 text-white" />
            )}
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center font-display mb-2">
          {mode === "create" ? "Bem-vindo!" : "Bem-vindo de volta"}
        </h1>
        <p className="text-center text-gray-400 mb-8">
          {mode === "create"
            ? "Crie um PIN para proteger seus dados"
            : "Digite seu PIN para acessar"}
        </p>

        <div className="space-y-4">
          {mode === "create" && (
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Seu nome</label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="input"
                placeholder="Como podemos te chamar?"
                autoFocus
              />
            </div>
          )}

          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">
              {mode === "create" ? "Crie seu PIN" : "PIN"}
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, "").slice(0, 8));
                setError("");
              }}
              className="input text-center text-2xl tracking-[0.5em] font-bold"
              placeholder="••••"
              autoFocus={mode === "enter"}
              onKeyDown={(e) => {
                if (e.key === "Enter" && mode === "enter") handleEnter();
              }}
            />
          </div>

          {mode === "create" && (
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Confirme o PIN</label>
              <input
                type="password"
                inputMode="numeric"
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 8));
                  setError("");
                }}
                className="input text-center text-2xl tracking-[0.5em] font-bold"
                placeholder="••••"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                }}
              />
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-lg py-2 px-3">
              {error}
            </div>
          )}

          <button
            onClick={mode === "create" ? handleCreate : handleEnter}
            className="btn-primary w-full"
          >
            {mode === "create" ? "Criar Conta" : "Entrar"}
          </button>

          {mode === "enter" && (
            <button
              onClick={() => {
                if (confirm("Isto vai apagar TODOS os seus dados. Continuar?")) {
                  Object.keys(localStorage)
                    .filter((k) => k.startsWith("finapp_"))
                    .forEach((k) => localStorage.removeItem(k));
                  window.location.reload();
                }
              }}
              className="text-xs text-gray-500 hover:text-gray-400 w-full text-center mt-2"
            >
              Esqueci meu PIN — apagar tudo e recomeçar
            </button>
          )}
        </div>

        <p className="text-xs text-gray-500 text-center mt-8">
          🔒 Seus dados ficam apenas no seu dispositivo
        </p>
      </div>
    </div>
  );
}
