"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, formatBRL, uid } from "@/lib/storage";
import { Cartao } from "@/lib/types";
import { Plus, Trash2, Edit2, Sparkles, CreditCard } from "lucide-react";
import { Modal } from "./DashboardView";

const BANCOS = [
  { nome: "Nubank", cor: "#8A05BE" },
  { nome: "Itaú", cor: "#EC7000" },
  { nome: "Inter", cor: "#FF7A00" },
  { nome: "Santander", cor: "#EC0000" },
  { nome: "Bradesco", cor: "#CC092F" },
  { nome: "C6 Bank", cor: "#1C1C1C" },
  { nome: "Caixa", cor: "#1C75BC" },
  { nome: "BB", cor: "#FAB419" },
  { nome: "Outro", cor: "#8B7DFF" },
];

function calcularDiasParaFechamento(diaFechamento: number): number {
  const hoje = new Date();
  const hojeDia = hoje.getDate();
  if (diaFechamento > hojeDia) {
    return diaFechamento - hojeDia;
  }
  // próximo mês
  const proxFechamento = new Date(hoje.getFullYear(), hoje.getMonth() + 1, diaFechamento);
  const diff = Math.ceil((proxFechamento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export default function CartoesView() {
  const [cartoes, setCartoes] = useLocalStorage<Cartao[]>("cartoes", []);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Cartao>>({});

  const melhorCartao = useMemo(() => {
    if (cartoes.length === 0) return null;
    return cartoes.reduce((melhor, c) => {
      const diasC = calcularDiasParaFechamento(c.fechamento);
      const diasM = calcularDiasParaFechamento(melhor.fechamento);
      return diasC > diasM ? c : melhor;
    });
  }, [cartoes]);

  const openNew = () => {
    setEditId(null);
    setForm({ banco: "Nubank", cor: "#8A05BE", limite: 5000, usado: 0, fechamento: 5, vencimento: 12 });
    setShowModal(true);
  };

  const openEdit = (c: Cartao) => {
    setEditId(c.id);
    setForm(c);
    setShowModal(true);
  };

  const save = () => {
    if (!form.nome || !form.banco) return;
    const cartao: Cartao = {
      id: editId || uid(),
      nome: form.nome,
      banco: form.banco,
      cor: form.cor || "#8B7DFF",
      limite: Number(form.limite) || 0,
      usado: Number(form.usado) || 0,
      fechamento: Number(form.fechamento) || 1,
      vencimento: Number(form.vencimento) || 1,
    };
    setCartoes((prev) => (editId ? prev.map((c) => (c.id === editId ? cartao : c)) : [...prev, cartao]));
    setShowModal(false);
  };

  const remove = (id: string) => {
    if (confirm("Remover este cartão?")) {
      setCartoes((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Cartões de Crédito</h1>
          <p className="text-gray-400 mt-1">Gestão inteligente de prazos e limites</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Novo Cartão
        </button>
      </div>

      {/* Melhor cartão para hoje */}
      {melhorCartao && (
        <div className="card card-elevated p-6 border-accent-primary/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-accent-primary/15 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-accent-primary" />
              <span className="text-xs font-bold text-accent-primary uppercase tracking-widest">
                Recurso Premium
              </span>
            </div>
            <h3 className="text-2xl font-bold font-display mb-1">Melhor cartão para hoje</h3>
            <p className="text-sm text-gray-400 mb-5">
              Maior prazo de pagamento — fecha em {calcularDiasParaFechamento(melhorCartao.fechamento)} dias
            </p>
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-bg-elevated/50 border border-bg-border">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0"
                style={{ background: melhorCartao.cor }}
              >
                {melhorCartao.banco.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-500">{melhorCartao.banco}</div>
                <div className="text-xl font-bold truncate">{melhorCartao.nome}</div>
                <div className="text-sm text-gray-400 mt-1">
                  Fecha dia {melhorCartao.fechamento} · Disponível:{" "}
                  <span className="text-accent-success font-semibold">
                    {formatBRL(melhorCartao.limite - melhorCartao.usado)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabela */}
      {cartoes.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">💳</div>
          <h3 className="text-lg font-semibold mb-2">Nenhum cartão cadastrado</h3>
          <p className="text-gray-400 text-sm mb-6">
            Adicione seus cartões para acompanhar limites e datas de fechamento
          </p>
          <button onClick={openNew} className="btn-primary">
            Adicionar Cartão
          </button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-bg-border">
                  <th className="text-left text-xs font-bold text-accent-primary uppercase tracking-widest px-6 py-4">
                    Cartão
                  </th>
                  <th className="text-left text-xs font-bold text-accent-primary uppercase tracking-widest px-4 py-4">
                    Fechamento
                  </th>
                  <th className="text-left text-xs font-bold text-accent-primary uppercase tracking-widest px-4 py-4">
                    Limite Usado
                  </th>
                  <th className="text-left text-xs font-bold text-accent-primary uppercase tracking-widest px-4 py-4">
                    Disponível
                  </th>
                  <th className="px-4 py-4 w-20"></th>
                </tr>
              </thead>
              <tbody>
                {cartoes.map((c) => {
                  const disponivel = c.limite - c.usado;
                  const percentUsado = c.limite > 0 ? (c.usado / c.limite) * 100 : 0;
                  return (
                    <tr key={c.id} className="border-b border-bg-border last:border-0 hover:bg-white/5 group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0"
                            style={{ background: c.cor }}
                          >
                            {c.banco.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{c.nome}</div>
                            <div className="text-xs text-gray-500">{c.banco}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm">
                        Dia {c.fechamento}
                        <div className="text-xs text-gray-500">
                          em {calcularDiasParaFechamento(c.fechamento)}d
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-semibold">{formatBRL(c.usado)}</div>
                        <div className="h-1 mt-1 bg-bg-elevated rounded-full overflow-hidden w-24">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, percentUsado)}%`,
                              background:
                                percentUsado < 60 ? "#22C55E" : percentUsado < 85 ? "#F59E0B" : "#EF4444",
                            }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-semibold text-accent-success">{formatBRL(disponivel)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEdit(c)}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => remove(c.id)}
                            className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)} title={editId ? "Editar Cartão" : "Novo Cartão"}>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Nome do cartão</label>
              <input
                className="input"
                value={form.nome || ""}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Ultravioleta, Gold, SX"
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Banco</label>
              <div className="grid grid-cols-3 gap-2">
                {BANCOS.map((b) => (
                  <button
                    key={b.nome}
                    onClick={() => setForm({ ...form, banco: b.nome, cor: b.cor })}
                    className={`px-3 py-2 rounded-lg border text-sm flex items-center gap-2 transition-all ${
                      form.banco === b.nome
                        ? "border-white bg-white/5"
                        : "border-bg-border hover:border-white/30"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded"
                      style={{ background: b.cor }}
                    />
                    <span className="truncate">{b.nome}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Limite (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.limite ?? ""}
                  onChange={(e) => setForm({ ...form, limite: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Limite usado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.usado ?? ""}
                  onChange={(e) => setForm({ ...form, usado: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Dia fechamento</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  className="input"
                  value={form.fechamento ?? ""}
                  onChange={(e) => setForm({ ...form, fechamento: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Dia vencimento</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  className="input"
                  value={form.vencimento ?? ""}
                  onChange={(e) => setForm({ ...form, vencimento: Number(e.target.value) })}
                />
              </div>
            </div>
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
