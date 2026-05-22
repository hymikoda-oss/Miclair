"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, formatBRL, formatDateFull, todayISO, uid } from "@/lib/storage";
import { Transacao, Conta, Cartao, CategoriaTransacao } from "@/lib/types";
import {
  Plus,
  Trash2,
  Utensils,
  Home,
  Car,
  Gamepad2,
  Heart,
  GraduationCap,
  MoreHorizontal,
  TrendingUp,
  Search,
  Filter,
} from "lucide-react";
import { Modal } from "./DashboardView";

const CATEGORIAS: { id: CategoriaTransacao; label: string; icon: typeof Utensils; cor: string }[] = [
  { id: "alimentacao", label: "Alimentação", icon: Utensils, cor: "#F59E0B" },
  { id: "moradia", label: "Moradia", icon: Home, cor: "#8B7DFF" },
  { id: "transporte", label: "Transporte", icon: Car, cor: "#06B6D4" },
  { id: "lazer", label: "Lazer", icon: Gamepad2, cor: "#EC4899" },
  { id: "saude", label: "Saúde", icon: Heart, cor: "#EF4444" },
  { id: "educacao", label: "Educação", icon: GraduationCap, cor: "#10B981" },
  { id: "outros", label: "Outros", icon: MoreHorizontal, cor: "#6B7280" },
  { id: "receita", label: "Receita", icon: TrendingUp, cor: "#22C55E" },
];

export default function TransacoesView() {
  const [transacoes, setTransacoes] = useLocalStorage<Transacao[]>("transacoes", []);
  const [contas] = useLocalStorage<Conta[]>("contas", []);
  const [cartoes] = useLocalStorage<Cartao[]>("cartoes", []);
  const [showModal, setShowModal] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaTransacao | "todas">("todas");
  const [busca, setBusca] = useState("");

  const [form, setForm] = useState<Partial<Transacao>>({
    data: todayISO(),
    tipo: "despesa",
    metodo: "conta",
    categoria: "alimentacao",
  });

  const filtradas = useMemo(() => {
    return transacoes
      .filter((t) => filtroCategoria === "todas" || t.categoria === filtroCategoria)
      .filter((t) => !busca || t.descricao.toLowerCase().includes(busca.toLowerCase()))
      .sort((a, b) => b.data.localeCompare(a.data));
  }, [transacoes, filtroCategoria, busca]);

  const openNew = () => {
    setForm({
      data: todayISO(),
      tipo: "despesa",
      metodo: "conta",
      categoria: "alimentacao",
      valor: 0,
      descricao: "",
    });
    setShowModal(true);
  };

  const save = () => {
    if (!form.descricao || !form.valor || form.valor <= 0) return;

    const t: Transacao = {
      id: uid(),
      data: form.data || todayISO(),
      descricao: form.descricao,
      valor: Number(form.valor),
      categoria: form.tipo === "receita" ? "receita" : (form.categoria as CategoriaTransacao),
      tipo: form.tipo as "receita" | "despesa",
      metodo: form.metodo as "conta" | "cartao",
      contaId: form.metodo === "conta" ? form.contaId : undefined,
      cartaoId: form.metodo === "cartao" ? form.cartaoId : undefined,
    };

    setTransacoes((prev) => [t, ...prev]);
    setShowModal(false);
  };

  const remove = (id: string) => {
    if (confirm("Remover esta transação?")) {
      setTransacoes((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const quickAdd = (cat: CategoriaTransacao) => {
    setForm({
      data: todayISO(),
      tipo: "despesa",
      metodo: contas.length > 0 ? "conta" : "cartao",
      contaId: contas[0]?.id,
      cartaoId: cartoes[0]?.id,
      categoria: cat,
      valor: 0,
      descricao: "",
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Transações</h1>
          <p className="text-gray-400 mt-1">Registro rápido de receitas e despesas</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Nova Transação
        </button>
      </div>

      {/* Acesso rápido por categoria */}
      <div>
        <div className="text-sm font-semibold text-gray-400 mb-3">Categorização rápida</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIAS.filter((c) => c.id !== "receita")
            .slice(0, 4)
            .map((c) => {
              const Icon = c.icon;
              return (
                <button
                  key={c.id}
                  onClick={() => quickAdd(c.id)}
                  className="card p-4 hover:border-accent-primary/40 transition-all text-left group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform"
                    style={{ background: c.cor + "20" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: c.cor }} />
                  </div>
                  <div className="font-semibold text-sm">{c.label}</div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="input pl-10"
            placeholder="Buscar transação..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select
          className="input w-auto"
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value as any)}
        >
          <option value="todas">Todas categorias</option>
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Lista */}
      {filtradas.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold mb-2">
            {transacoes.length === 0 ? "Nenhuma transação ainda" : "Nada encontrado"}
          </h3>
          <p className="text-gray-400 text-sm">
            {transacoes.length === 0
              ? "Comece registrando seu primeiro gasto ou receita"
              : "Tente outro filtro ou busca"}
          </p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {filtradas.map((t, idx) => {
            const cat = CATEGORIAS.find((c) => c.id === t.categoria)!;
            const Icon = cat.icon;
            const conta = contas.find((c) => c.id === t.contaId);
            const cartao = cartoes.find((c) => c.id === t.cartaoId);
            return (
              <div
                key={t.id}
                className={`flex items-center gap-4 px-5 py-4 hover:bg-white/5 transition-colors group ${
                  idx > 0 ? "border-t border-bg-border" : ""
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: cat.cor + "20" }}
                >
                  <Icon className="w-5 h-5" style={{ color: cat.cor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{t.descricao}</div>
                  <div className="text-xs text-gray-500 truncate">
                    {formatDateFull(t.data)} · {cat.label}
                    {conta && ` · ${conta.nome}`}
                    {cartao && ` · ${cartao.nome}`}
                  </div>
                </div>
                <div
                  className={`font-bold font-display text-lg ${
                    t.tipo === "receita" ? "text-accent-success" : "text-white"
                  }`}
                >
                  {t.tipo === "receita" ? "+" : "-"}
                  {formatBRL(t.valor)}
                </div>
                <button
                  onClick={() => remove(t.id)}
                  className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)} title="Nova Transação">
          <div className="space-y-4">
            {/* Tipo */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-bg-elevated rounded-xl">
              <button
                onClick={() => setForm({ ...form, tipo: "despesa", categoria: "alimentacao" })}
                className={`py-2 rounded-lg font-medium text-sm transition-all ${
                  form.tipo === "despesa"
                    ? "bg-accent-danger/20 text-accent-danger"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                💸 Despesa
              </button>
              <button
                onClick={() => setForm({ ...form, tipo: "receita", categoria: "receita" })}
                className={`py-2 rounded-lg font-medium text-sm transition-all ${
                  form.tipo === "receita"
                    ? "bg-accent-success/20 text-accent-success"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                💰 Receita
              </button>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Descrição</label>
              <input
                className="input"
                value={form.descricao || ""}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Ex: Almoço, Uber, Salário"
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
                  placeholder="0,00"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Data</label>
                <input
                  type="date"
                  className="input"
                  value={form.data || ""}
                  onChange={(e) => setForm({ ...form, data: e.target.value })}
                />
              </div>
            </div>

            {form.tipo === "despesa" && (
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Categoria</label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIAS.filter((c) => c.id !== "receita").map((c) => {
                    const Icon = c.icon;
                    const active = form.categoria === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setForm({ ...form, categoria: c.id })}
                        className={`p-2 rounded-lg border transition-all ${
                          active ? "border-white bg-white/5" : "border-bg-border hover:border-white/30"
                        }`}
                      >
                        <Icon className="w-4 h-4 mx-auto mb-1" style={{ color: c.cor }} />
                        <div className="text-[10px] truncate">{c.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Pagamento</label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-bg-elevated rounded-xl mb-2">
                <button
                  onClick={() => setForm({ ...form, metodo: "conta" })}
                  className={`py-1.5 rounded-lg text-sm transition-all ${
                    form.metodo === "conta" ? "bg-accent-primary/20 text-accent-primary" : "text-gray-400"
                  }`}
                >
                  Conta
                </button>
                <button
                  onClick={() => setForm({ ...form, metodo: "cartao" })}
                  className={`py-1.5 rounded-lg text-sm transition-all ${
                    form.metodo === "cartao" ? "bg-accent-primary/20 text-accent-primary" : "text-gray-400"
                  }`}
                >
                  Cartão
                </button>
              </div>
              {form.metodo === "conta" ? (
                <select
                  className="input"
                  value={form.contaId || ""}
                  onChange={(e) => setForm({ ...form, contaId: e.target.value })}
                >
                  <option value="">Selecione uma conta</option>
                  {contas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} ({c.banco})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  className="input"
                  value={form.cartaoId || ""}
                  onChange={(e) => setForm({ ...form, cartaoId: e.target.value })}
                >
                  <option value="">Selecione um cartão</option>
                  {cartoes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome} ({c.banco})
                    </option>
                  ))}
                </select>
              )}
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
