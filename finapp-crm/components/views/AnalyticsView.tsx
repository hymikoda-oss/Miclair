"use client";

import { useMemo } from "react";
import { useLocalStorage, formatBRL } from "@/lib/storage";
import { Transacao, Cartao } from "@/lib/types";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const COLORS_CAT: Record<string, string> = {
  alimentacao: "#F59E0B",
  moradia: "#8B7DFF",
  transporte: "#06B6D4",
  lazer: "#EC4899",
  saude: "#EF4444",
  educacao: "#10B981",
  outros: "#6B7280",
  receita: "#22C55E",
};

const LABELS_CAT: Record<string, string> = {
  alimentacao: "Alimentação",
  moradia: "Moradia",
  transporte: "Transporte",
  lazer: "Lazer",
  saude: "Saúde",
  educacao: "Educação",
  outros: "Outros",
  receita: "Receita",
};

export default function AnalyticsView() {
  const [transacoes] = useLocalStorage<Transacao[]>("transacoes", []);
  const [cartoes] = useLocalStorage<Cartao[]>("cartoes", []);

  const mesAtual = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    return transacoes.filter((t) => new Date(t.data) >= inicio);
  }, [transacoes]);

  const totalReceitas = mesAtual.filter((t) => t.tipo === "receita").reduce((a, t) => a + t.valor, 0);
  const totalDespesas = mesAtual.filter((t) => t.tipo === "despesa").reduce((a, t) => a + t.valor, 0);
  const maiorBarra = Math.max(totalReceitas, totalDespesas, 1);

  // Por categoria
  const porCategoria = useMemo(() => {
    const m = new Map<string, number>();
    mesAtual
      .filter((t) => t.tipo === "despesa")
      .forEach((t) => m.set(t.categoria, (m.get(t.categoria) || 0) + t.valor));
    return Array.from(m.entries()).map(([categoria, valor]) => ({
      name: LABELS_CAT[categoria] || categoria,
      value: valor,
      cor: COLORS_CAT[categoria] || "#8B7DFF",
    }));
  }, [mesAtual]);

  // Fluxo diário
  const fluxoDiario = useMemo(() => {
    const m = new Map<string, { dia: string; receitas: number; despesas: number }>();
    const hoje = new Date();
    for (let i = 1; i <= hoje.getDate(); i++) {
      const dia = String(i).padStart(2, "0");
      m.set(dia, { dia, receitas: 0, despesas: 0 });
    }
    mesAtual.forEach((t) => {
      const dia = String(new Date(t.data).getDate()).padStart(2, "0");
      const cur = m.get(dia);
      if (cur) {
        if (t.tipo === "receita") cur.receitas += t.valor;
        else cur.despesas += t.valor;
      }
    });
    return Array.from(m.values());
  }, [mesAtual]);

  // Uso por cartão
  const usoPorCartao = useMemo(() => {
    const m = new Map<string, number>();
    mesAtual
      .filter((t) => t.metodo === "cartao" && t.cartaoId)
      .forEach((t) => m.set(t.cartaoId!, (m.get(t.cartaoId!) || 0) + t.valor));
    return Array.from(m.entries())
      .map(([id, total]) => {
        const c = cartoes.find((x) => x.id === id);
        return { name: c?.nome || "?", valor: total, cor: c?.cor || "#8B7DFF" };
      })
      .sort((a, b) => b.valor - a.valor);
  }, [mesAtual, cartoes]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-3xl font-bold font-display">Analytics</h1>
        <p className="text-gray-400 mt-1">Visão de fluxo de caixa do mês</p>
      </div>

      {/* Barras comparativas */}
      <div className="card p-6">
        <h2 className="text-lg font-bold font-display mb-5">Fluxo do Mês</h2>
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Receitas</span>
              <span className="font-bold text-accent-success">{formatBRL(totalReceitas)}</span>
            </div>
            <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-success to-emerald-400 transition-all duration-700"
                style={{ width: `${(totalReceitas / maiorBarra) * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Despesas</span>
              <span className="font-bold text-accent-danger">{formatBRL(totalDespesas)}</span>
            </div>
            <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-danger to-rose-400 transition-all duration-700"
                style={{ width: `${(totalDespesas / maiorBarra) * 100}%` }}
              />
            </div>
          </div>
          <div className="pt-4 border-t border-bg-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Saldo do mês</span>
              <span
                className={`text-2xl font-bold font-display ${
                  totalReceitas - totalDespesas >= 0 ? "text-accent-success" : "text-accent-danger"
                }`}
              >
                {totalReceitas - totalDespesas >= 0 ? "+" : ""}
                {formatBRL(totalReceitas - totalDespesas)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Categorias */}
        <div className="card p-6">
          <h2 className="text-lg font-bold font-display mb-1">Despesas por Categoria</h2>
          <p className="text-xs text-gray-500 mb-4">Distribuição percentual</p>
          {porCategoria.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              Sem despesas no mês
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={porCategoria}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {porCategoria.map((entry, i) => (
                      <Cell key={i} fill={entry.cor} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#13131C",
                      border: "1px solid #252535",
                      borderRadius: "12px",
                      color: "#e8e8f0",
                    }}
                    formatter={(v: number) => formatBRL(v)}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: "12px", color: "#8e8e9e" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Uso de cartão */}
        <div className="card p-6">
          <h2 className="text-lg font-bold font-display mb-1">Uso por Cartão</h2>
          <p className="text-xs text-gray-500 mb-4">Maior gerador de despesas no mês</p>
          {usoPorCartao.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
              Sem gastos em cartão no mês
            </div>
          ) : (
            <div className="space-y-3">
              {usoPorCartao.slice(0, 5).map((c, i) => {
                const max = usoPorCartao[0]?.valor || 1;
                const pct = (c.valor / max) * 100;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded" style={{ background: c.cor }} />
                        <span className="text-sm font-medium">{c.name}</span>
                      </div>
                      <span className="text-sm text-gray-400">{formatBRL(c.valor)}</span>
                    </div>
                    <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: c.cor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Fluxo diário */}
      <div className="card p-6">
        <h2 className="text-lg font-bold font-display mb-1">Fluxo Diário</h2>
        <p className="text-xs text-gray-500 mb-4">Comparativo entradas vs saídas</p>
        {transacoes.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-gray-500 text-sm">
            Nenhuma transação registrada
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fluxoDiario}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252535" />
                <XAxis dataKey="dia" stroke="#6B6B7E" style={{ fontSize: "11px" }} />
                <YAxis stroke="#6B6B7E" style={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    background: "#13131C",
                    border: "1px solid #252535",
                    borderRadius: "12px",
                    color: "#e8e8f0",
                  }}
                  formatter={(v: number) => formatBRL(v)}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="receitas"
                  stroke="#22C55E"
                  strokeWidth={2}
                  dot={{ fill: "#22C55E", r: 3 }}
                  name="Receitas"
                />
                <Line
                  type="monotone"
                  dataKey="despesas"
                  stroke="#EF4444"
                  strokeWidth={2}
                  dot={{ fill: "#EF4444", r: 3 }}
                  name="Despesas"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
