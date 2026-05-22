"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, formatBRL, formatDateFull, todayISO, uid, daysUntil } from "@/lib/storage";
import { DividaFixa } from "@/lib/types";
import { Plus, Trash2, Edit2, Check, Clock, AlertTriangle } from "lucide-react";
import { Modal } from "./DashboardView";

export default function DividasView() {
  const [dividas, setDividas] = useLocalStorage<DividaFixa[]>("dividas", []);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<DividaFixa>>({});

  const { proximos7Dias, pendentes, pagas } = useMemo(() => {
    const proximos7Dias = dividas
      .filter((d) => !d.pago)
      .filter((d) => {
        const dias = daysUntil(d.vencimento);
        return dias >= 0 && dias <= 7;
      });

    const pendentes = dividas
      .filter((d) => !d.pago)
      .sort((a, b) => a.vencimento.localeCompare(b.vencimento));

    const pagas = dividas.filter((d) => d.pago);

    return { proximos7Dias, pendentes, pagas };
  }, [dividas]);

  const totalProximos7 = proximos7Dias.reduce((a, d) => a + d.valor, 0);

  const openNew = () => {
    setEditId(null);
    setForm({
      vencimento: todayISO(),
      recorrente: true,
      pago: false,
    });
    setShowModal(true);
  };

  const openEdit = (d: DividaFixa) => {
    setEditId(d.id);
    setForm(d);
    setShowModal(true);
  };

  const save = () => {
    if (!form.descricao || !form.valor) return;
    const divida: DividaFixa = {
      id: editId || uid(),
      descricao: form.descricao,
      valor: Number(form.valor),
      vencimento: form.vencimento || todayISO(),
      pago: form.pago || false,
      recorrente: form.recorrente ?? true,
    };
    setDividas((prev) => (editId ? prev.map((d) => (d.id === editId ? divida : d)) : [...prev, divida]));
    setShowModal(false);
  };

  const togglePago = (id: string) => {
    setDividas((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const novoPago = !d.pago;
        // se recorrente e marcou pago, criar próximo mês
        if (novoPago && d.recorrente) {
          const proxData = new Date(d.vencimento);
          proxData.setMonth(proxData.getMonth() + 1);
          const proxIso = proxData.toISOString().split("T")[0];
          // adicionar nova dívida do próximo mês (em background)
          setTimeout(() => {
            setDividas((prevs) => {
              const jaExiste = prevs.some(
                (x) => x.descricao === d.descricao && x.vencimento === proxIso
              );
              if (jaExiste) return prevs;
              return [
                ...prevs,
                {
                  id: uid(),
                  descricao: d.descricao,
                  valor: d.valor,
                  vencimento: proxIso,
                  pago: false,
                  recorrente: true,
                },
              ];
            });
          }, 100);
        }
        return { ...d, pago: novoPago };
      })
    );
  };

  const remove = (id: string) => {
    if (confirm("Remover esta dívida?")) {
      setDividas((prev) => prev.filter((d) => d.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Dívidas Fixas</h1>
          <p className="text-gray-400 mt-1">Nunca mais esqueça uma conta</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Nova Dívida
        </button>
      </div>

      {/* Alerta próximos 7 dias */}
      <div
        className={`card p-6 relative overflow-hidden ${
          totalProximos7 > 0 ? "border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-transparent" : ""
        }`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className={`w-4 h-4 ${totalProximos7 > 0 ? "text-amber-400" : "text-gray-500"}`} />
            <span
              className={`text-xs font-bold uppercase tracking-widest ${
                totalProximos7 > 0 ? "text-amber-400" : "text-gray-500"
              }`}
            >
              Próximos 7 dias
            </span>
          </div>
          <div className="text-5xl font-bold font-display tracking-tight">{formatBRL(totalProximos7)}</div>
          <div className="text-sm text-gray-400 mt-2">
            {totalProximos7 > 0
              ? `Necessário para pagamento · ${proximos7Dias.length} ${
                  proximos7Dias.length === 1 ? "conta" : "contas"
                }`
              : "Tudo em dia 🎉"}
          </div>
        </div>
      </div>

      {/* Pendentes */}
      {pendentes.length > 0 && (
        <div>
          <h2 className="text-xl font-bold font-display mb-3">Pendentes</h2>
          <div className="space-y-2">
            {pendentes.map((d) => {
              const dias = daysUntil(d.vencimento);
              const status =
                dias < 0 ? "atrasada" : dias === 0 ? "hoje" : dias <= 7 ? "proxima" : "futura";
              const cores = {
                atrasada: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-400" },
                hoje: { bg: "bg-orange-500/10", border: "border-orange-500/30", text: "text-orange-400" },
                proxima: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-400" },
                futura: { bg: "", border: "", text: "text-gray-400" },
              }[status];

              return (
                <div
                  key={d.id}
                  className={`card p-4 flex items-center gap-4 group ${cores.bg} ${cores.border}`}
                >
                  <button
                    onClick={() => togglePago(d.id)}
                    className="w-8 h-8 rounded-lg border-2 border-bg-border hover:border-accent-success flex items-center justify-center transition-colors flex-shrink-0"
                  >
                    {d.pago && <Check className="w-4 h-4 text-accent-success" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate flex items-center gap-2">
                      {d.descricao}
                      {d.recorrente && (
                        <span className="text-[10px] bg-accent-primary/20 text-accent-primary px-1.5 py-0.5 rounded">
                          Recorrente
                        </span>
                      )}
                    </div>
                    <div className={`text-xs flex items-center gap-1 ${cores.text}`}>
                      <Clock className="w-3 h-3" />
                      {dias < 0
                        ? `Atrasada ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "dia" : "dias"}`
                        : dias === 0
                        ? "Vence hoje!"
                        : `Vence em ${dias} ${dias === 1 ? "dia" : "dias"}`}
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-500">{formatDateFull(d.vencimento)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold font-display text-lg">{formatBRL(d.valor)}</div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(d)}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => remove(d.id)}
                      className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pagas */}
      {pagas.length > 0 && (
        <details className="card p-4">
          <summary className="cursor-pointer font-semibold text-gray-400 hover:text-white">
            Pagas ({pagas.length})
          </summary>
          <div className="mt-4 space-y-2">
            {pagas.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-bg-elevated/50 opacity-60 group"
              >
                <button
                  onClick={() => togglePago(d.id)}
                  className="w-7 h-7 rounded-lg bg-accent-success/20 flex items-center justify-center flex-shrink-0"
                >
                  <Check className="w-4 h-4 text-accent-success" />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="text-sm line-through truncate">{d.descricao}</div>
                  <div className="text-xs text-gray-500">{formatDateFull(d.vencimento)}</div>
                </div>
                <div className="text-sm text-gray-400 line-through">{formatBRL(d.valor)}</div>
                <button
                  onClick={() => remove(d.id)}
                  className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </details>
      )}

      {dividas.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-lg font-semibold mb-2">Nenhuma dívida cadastrada</h3>
          <p className="text-gray-400 text-sm mb-6">
            Adicione aluguel, internet, assinaturas e outras contas recorrentes
          </p>
          <button onClick={openNew} className="btn-primary">
            Adicionar Dívida
          </button>
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)} title={editId ? "Editar Dívida" : "Nova Dívida"}>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Descrição</label>
              <input
                className="input"
                value={form.descricao || ""}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Ex: Aluguel, Internet, Netflix"
                autoFocus
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.valor ?? ""}
                  onChange={(e) => setForm({ ...form, valor: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Vencimento</label>
                <input
                  type="date"
                  className="input"
                  value={form.vencimento || ""}
                  onChange={(e) => setForm({ ...form, vencimento: e.target.value })}
                />
              </div>
            </div>
            <label className="flex items-center gap-3 p-3 rounded-lg bg-bg-elevated cursor-pointer">
              <input
                type="checkbox"
                checked={form.recorrente ?? true}
                onChange={(e) => setForm({ ...form, recorrente: e.target.checked })}
                className="w-4 h-4 accent-accent-primary"
              />
              <div>
                <div className="text-sm font-medium">Conta recorrente</div>
                <div className="text-xs text-gray-500">Gera próxima parcela ao marcar como paga</div>
              </div>
            </label>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                Cancelar
              </button>
              <button onClick={save} className="btn-primary flex-1">
                Salvar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
