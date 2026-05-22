"use client";

import { useMemo, useState } from "react";
import { useLocalStorage, formatBRL, todayISO, uid } from "@/lib/storage";
import { Conta, Transacao, DividaFixa, Orcamento } from "@/lib/types";
import { TrendingUp, TrendingDown, Wallet, Target, Plus, Trash2, Edit2 } from "lucide-react";

const CORES_BANCO = [
  { nome: "Nubank", cor: "#8A05BE" },
  { nome: "Itaú", cor: "#EC7000" },
  { nome: "Inter", cor: "#FF7A00" },
  { nome: "Santander", cor: "#EC0000" },
  { nome: "Bradesco", cor: "#CC092F" },
  { nome: "Caixa", cor: "#1C75BC" },
  { nome: "Banco do Brasil", cor: "#FAB419" },
  { nome: "C6 Bank", cor: "#1C1C1C" },
  { nome: "PicPay", cor: "#21C25E" },
  { nome: "Outro", cor: "#8B7DFF" },
];

export default function DashboardView() {
  const [contas, setContas] = useLocalStorage<Conta[]>("contas", []);
  const [transacoes] = useLocalStorage<Transacao[]>("transacoes", []);
  const [dividas] = useLocalStorage<DividaFixa[]>("dividas", []);
  const [orcamento, setOrcamento] = useLocalStorage<Orcamento>("orcamento", { mensal: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [showBudget, setShowBudget] = useState(false);

  const [form, setForm] = useState<Partial<Conta>>({});

  const saldoTotal = contas.reduce((acc, c) => acc + c.saldo, 0);

  const mesAtual = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    return transacoes.filter((t) => new Date(t.data) >= inicio);
  }, [transacoes]);

  const despesasMes = mesAtual.filter((t) => t.tipo === "despesa").reduce((a, t) => a + t.valor, 0);
  const receitasMes = mesAtual.filter((t) => t.tipo === "receita").reduce((a, t) => a + t.valor, 0);

  const ritmoPercent = orcamento.mensal > 0 ? Math.min(100, (despesasMes / orcamento.mensal) * 100) : 0;
  const ritmoColor = ritmoPercent < 60 ? "#22C55E" : ritmoPercent < 85 ? "#F59E0B" : "#EF4444";
  const ritmoMsg =
    ritmoPercent === 0
      ? "Comece registrando suas despesas"
      : ritmoPercent < 60
      ? "Você está no ritmo certo 🎯"
      : ritmoPercent < 85
      ? "Atenção ao ritmo de gastos ⚠️"
      : ritmoPercent < 100
      ? "Quase no limite do orçamento"
      : "Orçamento estourado este mês";

  const dividasProximas = dividas
    .filter((d) => !d.pago)
    .filter((d) => {
      const dias = Math.ceil((new Date(d.vencimento).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return dias >= 0 && dias <= 7;
    })
    .reduce((a, d) => a + d.valor, 0);

  const openNew = () => {
    setEditId(null);
    setForm({ banco: "Nubank", cor: "#8A05BE", saldo: 0 });
    setShowModal(true);
  };

  const openEdit = (c: Conta) => {
    setEditId(c.id);
    setForm(c);
    setShowModal(true);
  };

  const save = () => {
    if (!form.nome || !form.banco) return;
    const conta: Conta = {
      id: editId || uid(),
      nome: form.nome,
      banco: form.banco,
      cor: form.cor || "#8B7DFF",
      saldo: Number(form.saldo) || 0,
    };
    setContas((prev) => (editId ? prev.map((c) => (c.id === editId ? conta : c)) : [...prev, conta]));
    setShowModal(false);
  };

  const remove = (id: string) => {
    if (confirm("Remover esta conta?")) {
      setContas((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-3xl font-bold font-display">Dashboard</h1>
        <p className="text-gray-400 mt-1">Visão geral do seu patrimônio</p>
      </div>

      {/* Saldo total + Ritmo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card card-elevated p-6 lg:col-span-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
          <div className="relative">
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <Wallet className="w-4 h-4" />
              <span className="text-sm">Saldo Total</span>
            </div>
            <div className="text-5xl font-bold font-display tracking-tight">{formatBRL(saldoTotal)}</div>
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-8 h-8 rounded-lg bg-accent-success/15 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-accent-success" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Receitas no mês</div>
                  <div className="font-semibold text-accent-success">{formatBRL(receitasMes)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-8 h-8 rounded-lg bg-accent-danger/15 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-accent-danger" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Despesas no mês</div>
                  <div className="font-semibold text-accent-danger">{formatBRL(despesasMes)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-gray-400">
              <Target className="w-4 h-4" />
              <span className="text-sm">Ritmo de Gastos</span>
            </div>
            <button
              onClick={() => setShowBudget(true)}
              className="text-xs text-accent-primary hover:underline"
            >
              Editar
            </button>
          </div>
          <div className="text-3xl font-bold mb-1">{ritmoPercent.toFixed(0)}%</div>
          <div className="text-xs text-gray-500 mb-3">do orçamento de {formatBRL(orcamento.mensal)}</div>
          <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${ritmoPercent}%`, background: ritmoColor }}
            />
          </div>
          <div className="text-xs mt-3" style={{ color: ritmoColor }}>
            {ritmoMsg}
          </div>
        </div>
      </div>

      {/* Alerta dívidas */}
      {dividasProximas > 0 && (
        <div className="card p-5 border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-transparent">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="text-xs text-amber-400 font-semibold mb-1">PRÓXIMOS 7 DIAS</div>
              <div className="text-2xl font-bold">{formatBRL(dividasProximas)}</div>
              <div className="text-sm text-gray-400">Necessário para pagamentos</div>
            </div>
            <div className="text-4xl">⏰</div>
          </div>
        </div>
      )}

      {/* Lista de contas */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold font-display">Minhas Contas</h2>
          <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <Plus className="w-4 h-4" /> Nova Conta
          </button>
        </div>

        {contas.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-6xl mb-4">🏦</div>
            <h3 className="text-lg font-semibold mb-2">Adicione sua primeira conta</h3>
            <p className="text-gray-400 text-sm mb-6">
              Comece cadastrando seus bancos para ver tudo num só lugar
            </p>
            <button onClick={openNew} className="btn-primary">
              Adicionar Conta
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contas.map((c) => (
              <div key={c.id} className="card p-5 group hover:border-accent-primary/40 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: c.cor }}
                  >
                    {c.banco.charAt(0)}
                  </div>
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
                </div>
                <div className="text-xs text-gray-500">{c.banco}</div>
                <div className="font-semibold text-white mb-2">{c.nome}</div>
                <div className="text-2xl font-bold font-display">{formatBRL(c.saldo)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal nova conta */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)} title={editId ? "Editar Conta" : "Nova Conta"}>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Apelido da conta</label>
              <input
                className="input"
                value={form.nome || ""}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Conta principal"
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Banco</label>
              <div className="grid grid-cols-5 gap-2">
                {CORES_BANCO.map((b) => (
                  <button
                    key={b.nome}
                    onClick={() => setForm({ ...form, banco: b.nome, cor: b.cor })}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      form.banco === b.nome ? "border-white" : "border-transparent"
                    }`}
                    style={{ background: b.cor + "20" }}
                  >
                    <div
                      className="w-full aspect-square rounded-md flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: b.cor }}
                    >
                      {b.nome.charAt(0)}
                    </div>
                    <div className="text-[10px] mt-1 truncate">{b.nome}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Saldo atual (R$)</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={form.saldo ?? ""}
                onChange={(e) => setForm({ ...form, saldo: Number(e.target.value) })}
                placeholder="0,00"
              />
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

      {/* Modal orçamento */}
      {showBudget && (
        <Modal onClose={() => setShowBudget(false)} title="Orçamento Mensal">
          <div className="space-y-4">
            <p className="text-sm text-gray-400">
              Defina quanto você planeja gastar por mês. Vamos te ajudar a acompanhar.
            </p>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Limite mensal (R$)</label>
              <input
                type="number"
                step="0.01"
                className="input"
                value={orcamento.mensal || ""}
                onChange={(e) => setOrcamento({ mensal: Number(e.target.value) })}
                placeholder="3000,00"
                autoFocus
              />
            </div>
            <button onClick={() => setShowBudget(false)} className="btn-primary w-full">
              Salvar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function Modal({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="card card-elevated w-full max-w-md p-6 max-h-[90vh] overflow-y-auto animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold font-display mb-5">{title}</h2>
        {children}
      </div>
    </div>
  );
}
