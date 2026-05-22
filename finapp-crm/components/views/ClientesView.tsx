"use client";

import { useState, useMemo } from "react";
import { useLocalStorage, formatBRL, formatDateFull, todayISO, uid, daysUntil } from "@/lib/storage";
import { Cliente, CicloCobranca } from "@/lib/types";
import {
  Plus,
  Trash2,
  Edit2,
  ArrowUpDown,
  Calendar,
  TrendingUp,
  DollarSign,
  Users,
  Pause,
  Play,
} from "lucide-react";
import { Modal } from "./DashboardView";

const CORES = [
  "#8B7DFF",
  "#FF9F40",
  "#22C55E",
  "#06B6D4",
  "#EC4899",
  "#F59E0B",
  "#A78BFA",
  "#10B981",
];

const CICLOS: { id: CicloCobranca; label: string; dias: number; cor: string; gradiente: string }[] = [
  { id: "semanal", label: "Semanal", dias: 7, cor: "#22C55E", gradiente: "from-green-500 to-emerald-500" },
  { id: "quinzenal", label: "Quinzenal", dias: 15, cor: "#06B6D4", gradiente: "from-cyan-500 to-blue-500" },
  { id: "mensal", label: "Mensal", dias: 30, cor: "#8B7DFF", gradiente: "from-violet-500 to-purple-500" },
];

type SortBy = "pagamento" | "investimento" | "fee" | "nome";

export default function ClientesView() {
  const [clientes, setClientes] = useLocalStorage<Cliente[]>("clientes", []);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Cliente>>({});
  const [sortBy, setSortBy] = useState<SortBy>("pagamento");
  const [filterStatus, setFilterStatus] = useState<"todos" | "ativo" | "pausado">("todos");

  const stats = useMemo(() => {
    const ativos = clientes.filter((c) => c.status === "ativo");
    const totalInvest = ativos.reduce((a, c) => a + c.investimentoPlataforma, 0);
    const totalFee = ativos.reduce((a, c) => a + c.monthlyFee, 0);
    return {
      ativos: ativos.length,
      totalInvest,
      totalFee,
      ticketMedio: ativos.length ? totalFee / ativos.length : 0,
    };
  }, [clientes]);

  const filtrados = useMemo(() => {
    let list = [...clientes];
    if (filterStatus !== "todos") list = list.filter((c) => c.status === filterStatus);
    list.sort((a, b) => {
      if (sortBy === "pagamento") return a.proximoPagamento.localeCompare(b.proximoPagamento);
      if (sortBy === "investimento") return b.investimentoPlataforma - a.investimentoPlataforma;
      if (sortBy === "fee") return b.monthlyFee - a.monthlyFee;
      return a.nome.localeCompare(b.nome);
    });
    return list;
  }, [clientes, sortBy, filterStatus]);

  const openNew = () => {
    setEditId(null);
    setForm({
      ciclo: "mensal",
      status: "ativo",
      proximoPagamento: todayISO(),
      cor: CORES[Math.floor(Math.random() * CORES.length)],
      investimentoPlataforma: 0,
      monthlyFee: 0,
      observacoes: "",
    });
    setShowModal(true);
  };

  const openEdit = (c: Cliente) => {
    setEditId(c.id);
    setForm(c);
    setShowModal(true);
  };

  const save = () => {
    if (!form.nome) return;
    const c: Cliente = {
      id: editId || uid(),
      nome: form.nome,
      empresa: form.empresa || "",
      investimentoPlataforma: Number(form.investimentoPlataforma) || 0,
      monthlyFee: Number(form.monthlyFee) || 0,
      ciclo: (form.ciclo as CicloCobranca) || "mensal",
      proximoPagamento: form.proximoPagamento || todayISO(),
      status: (form.status as Cliente["status"]) || "ativo",
      observacoes: form.observacoes || "",
      cor: form.cor || CORES[0],
    };
    setClientes((prev) => (editId ? prev.map((x) => (x.id === editId ? c : x)) : [...prev, c]));
    setShowModal(false);
  };

  const togglePause = (id: string) => {
    setClientes((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === "ativo" ? "pausado" : "ativo" } : c
      )
    );
  };

  const remove = (id: string) => {
    if (confirm("Remover este cliente?")) {
      setClientes((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const avancarPagamento = (c: Cliente) => {
    const data = new Date(c.proximoPagamento);
    const ciclo = CICLOS.find((x) => x.id === c.ciclo)!;
    data.setDate(data.getDate() + ciclo.dias);
    setClientes((prev) =>
      prev.map((x) => (x.id === c.id ? { ...x, proximoPagamento: data.toISOString().split("T")[0] } : x))
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display">Carteira de Clientes</h1>
          <p className="text-gray-400 mt-1">Gestão de clientes e faturamento</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus className="w-4 h-4" /> Novo Cliente
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Users} label="Clientes ativos" value={stats.ativos.toString()} color="#8B7DFF" />
        <StatCard
          icon={TrendingUp}
          label="Verba em plataforma"
          value={formatBRL(stats.totalInvest)}
          color="#06B6D4"
          small
        />
        <StatCard
          icon={DollarSign}
          label="MRR (Monthly Fee)"
          value={formatBRL(stats.totalFee)}
          color="#22C55E"
          small
        />
        <StatCard
          icon={DollarSign}
          label="Ticket médio"
          value={formatBRL(stats.ticketMedio)}
          color="#FF9F40"
          small
        />
      </div>

      {/* Filtros e sort */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 p-1 bg-bg-elevated rounded-xl">
          {(["todos", "ativo", "pausado"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                filterStatus === s ? "bg-accent-primary/20 text-accent-primary" : "text-gray-400"
              }`}
            >
              {s === "todos" ? "Todos" : s === "ativo" ? "Ativos" : "Pausados"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <ArrowUpDown className="w-4 h-4" />
          Ordenar por:
          <select
            className="input w-auto py-1.5 text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
          >
            <option value="pagamento">Próximo pagamento</option>
            <option value="investimento">Maior investimento</option>
            <option value="fee">Maior fee</option>
            <option value="nome">Nome (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Lista de clientes */}
      {filtrados.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">🤝</div>
          <h3 className="text-lg font-semibold mb-2">
            {clientes.length === 0 ? "Nenhum cliente ainda" : "Nada encontrado nesse filtro"}
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            {clientes.length === 0 && "Comece adicionando seu primeiro cliente"}
          </p>
          {clientes.length === 0 && (
            <button onClick={openNew} className="btn-primary">
              Adicionar Cliente
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtrados.map((c) => {
            const ciclo = CICLOS.find((x) => x.id === c.ciclo)!;
            const dias = daysUntil(c.proximoPagamento);
            const isLate = dias < 0;
            const isClose = dias >= 0 && dias <= 3;
            return (
              <div
                key={c.id}
                className={`card p-5 group hover:border-accent-tertiary/40 transition-all relative overflow-hidden ${
                  c.status === "pausado" ? "opacity-60" : ""
                }`}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ background: c.cor }}
                />
                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
                    style={{ background: c.cor }}
                  >
                    {c.nome.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold truncate">{c.nome}</div>
                    <div className="text-xs text-gray-400 truncate">{c.empresa || "—"}</div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => togglePause(c.id)}
                      title={c.status === "ativo" ? "Pausar" : "Ativar"}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
                    >
                      {c.status === "ativo" ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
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

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-bg-elevated/50 rounded-lg p-3">
                    <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">
                      Investimento
                    </div>
                    <div className="font-bold text-sm">{formatBRL(c.investimentoPlataforma)}</div>
                    <div className="text-[10px] text-gray-500">Google/Meta Ads</div>
                  </div>
                  <div className="bg-bg-elevated/50 rounded-lg p-3">
                    <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">
                      Monthly Fee
                    </div>
                    <div className="font-bold text-sm text-accent-success">{formatBRL(c.monthlyFee)}</div>
                    <div className="text-[10px] text-gray-500">Fee agência</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded`}
                      style={{ background: ciclo.cor + "20", color: ciclo.cor }}
                    >
                      {ciclo.label}
                    </div>
                  </div>
                  <button
                    onClick={() => avancarPagamento(c)}
                    className={`text-xs flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors ${
                      isLate
                        ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                        : isClose
                        ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                        : "bg-white/5 hover:bg-white/10 text-gray-400"
                    }`}
                    title="Marcar como pago (avança ciclo)"
                  >
                    <Calendar className="w-3 h-3" />
                    {isLate
                      ? `Atrasado ${Math.abs(dias)}d`
                      : dias === 0
                      ? "Hoje!"
                      : `Em ${dias}d`}
                  </button>
                </div>

                {c.observacoes && (
                  <div className="mt-3 pt-3 border-t border-bg-border text-xs text-gray-400 line-clamp-2">
                    {c.observacoes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ciclos info */}
      <div>
        <h2 className="text-xl font-bold font-display mb-3">Ciclos e Frequências</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CICLOS.map((c) => (
            <div key={c.id} className="card p-5 relative overflow-hidden">
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${c.gradiente}`}
              />
              <Calendar className="w-6 h-6 mb-3" style={{ color: c.cor }} />
              <h3 className="font-bold font-display text-lg mb-1" style={{ color: c.cor }}>
                {c.label}
              </h3>
              <p className="text-sm text-gray-400">
                {c.id === "semanal" && "Clientes com faturamento recorrente a cada 7 dias (comum para budgets de plataforma)."}
                {c.id === "quinzenal" && "Ciclo de 15 dias para clientes de médio porte ou fluxos de caixa específicos."}
                {c.id === "mensal" && "Modelo tradicional de 30 dias para fees de serviço e agência."}
              </p>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <Modal onClose={() => setShowModal(false)} title={editId ? "Editar Cliente" : "Novo Cliente"}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Nome do contato</label>
                <input
                  className="input"
                  value={form.nome || ""}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="João Silva"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Empresa</label>
                <input
                  className="input"
                  value={form.empresa || ""}
                  onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                  placeholder="Empresa LTDA"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Investimento (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.investimentoPlataforma ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, investimentoPlataforma: Number(e.target.value) })
                  }
                  placeholder="Verba Google/Meta"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Monthly Fee (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={form.monthlyFee ?? ""}
                  onChange={(e) => setForm({ ...form, monthlyFee: Number(e.target.value) })}
                  placeholder="Fee da agência"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Ciclo de cobrança</label>
              <div className="grid grid-cols-3 gap-2">
                {CICLOS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setForm({ ...form, ciclo: c.id })}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                      form.ciclo === c.id
                        ? "border-white bg-white/5"
                        : "border-bg-border hover:border-white/30"
                    }`}
                    style={form.ciclo === c.id ? { borderColor: c.cor, color: c.cor } : {}}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Próximo pagamento</label>
                <input
                  type="date"
                  className="input"
                  value={form.proximoPagamento || ""}
                  onChange={(e) => setForm({ ...form, proximoPagamento: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Status</label>
                <select
                  className="input"
                  value={form.status || "ativo"}
                  onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                >
                  <option value="ativo">Ativo</option>
                  <option value="pausado">Pausado</option>
                  <option value="encerrado">Encerrado</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Cor</label>
              <div className="flex gap-2 flex-wrap">
                {CORES.map((cor) => (
                  <button
                    key={cor}
                    onClick={() => setForm({ ...form, cor })}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${
                      form.cor === cor ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ background: cor }}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Observações</label>
              <textarea
                className="input resize-none"
                rows={3}
                value={form.observacoes || ""}
                onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                placeholder="Notas sobre o cliente, plataforma, etc."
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
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  small,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  color: string;
  small?: boolean;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: color + "20" }}
        >
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <div className={`font-bold font-display ${small ? "text-xl" : "text-3xl"}`}>{value}</div>
    </div>
  );
}
