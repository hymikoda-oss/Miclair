"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, todayISO, uid } from "@/lib/storage";
import { Tarefa, Cliente } from "@/lib/types";
import { Plus, Trash2, AlertCircle, Circle, CheckCircle2 } from "lucide-react";
import { Modal } from "./DashboardView";

const PRIORIDADES: { id: Tarefa["prioridade"]; label: string; cor: string; bg: string }[] = [
  { id: "urgente", label: "Urgente", cor: "#EF4444", bg: "bg-red-500/10" },
  { id: "normal", label: "Normal", cor: "#8B7DFF", bg: "bg-violet-500/10" },
  { id: "baixa", label: "Baixa", cor: "#6B7280", bg: "bg-gray-500/10" },
];

export default function TarefasView() {
  const [tarefas, setTarefas] = useLocalStorage<Tarefa[]>("tarefas", []);
  const [clientes] = useLocalStorage<Cliente[]>("clientes", []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<Tarefa>>({});
  const [filter, setFilter] = useState<"todas" | "pendentes" | "concluidas">("pendentes");

  const filtradas = useMemo(() => {
    let list = [...tarefas];
    if (filter === "pendentes") list = list.filter((t) => !t.concluida);
    if (filter === "concluidas") list = list.filter((t) => t.concluida);
    return list.sort((a, b) => {
      // Concluídas para baixo
      if (a.concluida !== b.concluida) return a.concluida ? 1 : -1;
      // Por prioridade
      const order = { urgente: 0, normal: 1, baixa: 2 };
      return order[a.prioridade] - order[b.prioridade];
    });
  }, [tarefas, filter]);

  const stats = useMemo(() => {
    const pendentes = tarefas.filter((t) => !t.concluida);
    const urgentes = pendentes.filter((t) => t.prioridade === "urgente").length;
    const total = pendentes.length;
    return { urgentes, total };
  }, [tarefas]);

  const openNew = () => {
    setForm({
      prioridade: "normal",
      concluida: false,
    });
    setShowModal(true);
  };

  const save = () => {
    if (!form.titulo) return;
    const t: Tarefa = {
      id: uid(),
      titulo: form.titulo,
      prioridade: form.prioridade || "normal",
      concluida: false,
      clienteId: form.clienteId,
      criadaEm: new Date().toISOString(),
    };
    setTarefas((prev) => [t, ...prev]);
    setShowModal(false);
  };

  const toggle = (id: string) => {
    setTarefas((prev) => prev.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t)));
  };

  const remove = (id: string) => {
    setTarefas((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Tarefas</h1>
          <p className="text-gray-400 mt-1">
            {stats.total > 0
              ? `${stats.total} ${stats.total === 1 ? "pendente" : "pendentes"}${
                  stats.urgentes > 0 ? ` · ${stats.urgentes} urgente${stats.urgentes > 1 ? "s" : ""}` : ""
                }`
              : "Tudo em ordem"}
          </p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Nova Tarefa
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 p-1 bg-bg-elevated rounded-xl w-fit">
        {(["pendentes", "concluidas", "todas"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
              filter === f ? "bg-accent-primary/20 text-accent-primary" : "text-gray-400"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Lista */}
      {filtradas.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">{filter === "concluidas" ? "🌱" : "✨"}</div>
          <h3 className="text-lg font-semibold mb-2">
            {tarefas.length === 0
              ? "Nenhuma tarefa criada"
              : filter === "concluidas"
              ? "Nada concluído ainda"
              : "Tudo em ordem!"}
          </h3>
          <p className="text-gray-400 text-sm">
            {tarefas.length === 0
              ? "Adicione tarefas para não esquecer obrigações"
              : filter === "pendentes" && "Você concluiu todas as tarefas pendentes 🎉"}
          </p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {filtradas.map((t, idx) => {
            const prio = PRIORIDADES.find((p) => p.id === t.prioridade)!;
            const cliente = t.clienteId ? clientes.find((c) => c.id === t.clienteId) : null;
            return (
              <div
                key={t.id}
                className={`flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors group ${
                  idx > 0 ? "border-t border-bg-border" : ""
                } ${t.concluida ? "opacity-50" : ""}`}
              >
                <button
                  onClick={() => toggle(t.id)}
                  className="flex-shrink-0 transition-transform hover:scale-110"
                >
                  {t.concluida ? (
                    <CheckCircle2 className="w-6 h-6 text-accent-success" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-500 hover:text-accent-primary" />
                  )}
                </button>

                {t.prioridade === "urgente" && !t.concluida && (
                  <AlertCircle className="w-4 h-4 text-red-400 animate-pulse flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <div className={`font-medium ${t.concluida ? "line-through text-gray-500" : ""}`}>
                    {t.titulo}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{ background: prio.cor + "20", color: prio.cor }}
                    >
                      {prio.label}
                    </span>
                    {cliente && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: cliente.cor }}
                        />
                        {cliente.nome}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => remove(t.id)}
                  className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)} title="Nova Tarefa">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">O que precisa fazer?</label>
              <input
                className="input"
                value={form.titulo || ""}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ex: Enviar proposta para Cliente X"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") save();
                }}
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Prioridade</label>
              <div className="grid grid-cols-3 gap-2">
                {PRIORIDADES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setForm({ ...form, prioridade: p.id })}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                      form.prioridade === p.id
                        ? "border-white"
                        : "border-bg-border hover:border-white/30"
                    }`}
                    style={form.prioridade === p.id ? { borderColor: p.cor, color: p.cor } : {}}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            {clientes.length > 0 && (
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Cliente (opcional)</label>
                <select
                  className="input"
                  value={form.clienteId || ""}
                  onChange={(e) => setForm({ ...form, clienteId: e.target.value || undefined })}
                >
                  <option value="">Nenhum</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} {c.empresa && `(${c.empresa})`}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                Cancelar
              </button>
              <button onClick={save} className="btn-primary flex-1">
                Criar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
