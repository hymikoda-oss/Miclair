"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, uid } from "@/lib/storage";
import { Nota } from "@/lib/types";
import { Plus, Trash2, Search, FileText } from "lucide-react";

export default function NotasView() {
  const [notas, setNotas] = useLocalStorage<Nota[]>("notas", []);
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    const list = busca
      ? notas.filter(
          (n) =>
            n.titulo.toLowerCase().includes(busca.toLowerCase()) ||
            n.conteudo.toLowerCase().includes(busca.toLowerCase())
        )
      : notas;
    return list.sort((a, b) => b.atualizadaEm.localeCompare(a.atualizadaEm));
  }, [notas, busca]);

  const nota = notas.find((n) => n.id === selecionada);

  const novaNota = () => {
    const n: Nota = {
      id: uid(),
      titulo: "Nova nota",
      conteudo: "",
      atualizadaEm: new Date().toISOString(),
    };
    setNotas((prev) => [n, ...prev]);
    setSelecionada(n.id);
  };

  const update = (campo: "titulo" | "conteudo", valor: string) => {
    if (!selecionada) return;
    setNotas((prev) =>
      prev.map((n) =>
        n.id === selecionada ? { ...n, [campo]: valor, atualizadaEm: new Date().toISOString() } : n
      )
    );
  };

  const remove = (id: string) => {
    if (confirm("Apagar esta nota?")) {
      setNotas((prev) => prev.filter((n) => n.id !== id));
      if (selecionada === id) setSelecionada(null);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Notas</h1>
          <p className="text-gray-400 mt-1">Anotações soltas, ideias, briefings</p>
        </div>
        <button onClick={novaNota} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Nova Nota
        </button>
      </div>

      {notas.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold mb-2">Nenhuma nota ainda</h3>
          <p className="text-gray-400 text-sm mb-6">
            Crie notas para guardar ideias, briefings de cliente ou lembretes
          </p>
          <button onClick={novaNota} className="btn-primary">
            Criar Primeira Nota
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
          {/* Lista */}
          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="p-3 border-b border-bg-border">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  className="input pl-10 text-sm py-2"
                  placeholder="Buscar..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filtradas.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelecionada(n.id)}
                  className={`w-full text-left px-4 py-3 border-b border-bg-border hover:bg-white/5 transition-colors ${
                    selecionada === n.id ? "bg-accent-primary/10 border-l-2 border-l-accent-primary" : ""
                  }`}
                >
                  <div className="font-semibold truncate text-sm">{n.titulo || "Sem título"}</div>
                  <div className="text-xs text-gray-500 truncate mt-0.5">
                    {n.conteudo.slice(0, 60) || "Vazia..."}
                  </div>
                  <div className="text-[10px] text-gray-600 mt-1">
                    {new Date(n.atualizadaEm).toLocaleDateString("pt-BR")}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Editor */}
          <div className="card p-0 overflow-hidden lg:col-span-2 flex flex-col">
            {nota ? (
              <>
                <div className="p-4 border-b border-bg-border flex items-center gap-3">
                  <input
                    className="bg-transparent flex-1 text-xl font-bold font-display focus:outline-none"
                    value={nota.titulo}
                    onChange={(e) => update("titulo", e.target.value)}
                    placeholder="Título..."
                  />
                  <button
                    onClick={() => remove(nota.id)}
                    className="w-9 h-9 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  className="flex-1 bg-transparent p-4 resize-none focus:outline-none text-sm leading-relaxed"
                  value={nota.conteudo}
                  onChange={(e) => update("conteudo", e.target.value)}
                  placeholder="Comece a escrever..."
                />
                <div className="p-2 text-xs text-gray-600 text-right border-t border-bg-border">
                  Salva automaticamente · {new Date(nota.atualizadaEm).toLocaleString("pt-BR")}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                <div className="text-center">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  Selecione uma nota para editar
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
