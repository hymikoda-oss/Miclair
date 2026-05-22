export interface Conta {
  id: string;
  nome: string;
  banco: string;
  cor: string;
  saldo: number;
}

export interface Cartao {
  id: string;
  nome: string;
  banco: string;
  limite: number;
  fechamento: number; // dia
  vencimento: number; // dia
  usado: number;
  cor: string;
}

export type CategoriaTransacao =
  | "alimentacao"
  | "moradia"
  | "transporte"
  | "lazer"
  | "saude"
  | "educacao"
  | "outros"
  | "receita";

export interface Transacao {
  id: string;
  data: string; // ISO
  descricao: string;
  valor: number;
  categoria: CategoriaTransacao;
  tipo: "receita" | "despesa";
  metodo: "conta" | "cartao";
  contaId?: string;
  cartaoId?: string;
}

export interface DividaFixa {
  id: string;
  descricao: string;
  valor: number;
  vencimento: string; // ISO
  pago: boolean;
  recorrente: boolean;
}

export type CicloCobranca = "semanal" | "quinzenal" | "mensal";

export interface Cliente {
  id: string;
  nome: string;
  empresa: string;
  investimentoPlataforma: number; // verba em Meta/Google Ads
  monthlyFee: number; // fee da agência
  ciclo: CicloCobranca;
  proximoPagamento: string; // ISO
  status: "ativo" | "pausado" | "encerrado";
  observacoes: string;
  cor: string;
}

export interface Tarefa {
  id: string;
  titulo: string;
  prioridade: "urgente" | "normal" | "baixa";
  concluida: boolean;
  clienteId?: string;
  criadaEm: string;
}

export interface Nota {
  id: string;
  titulo: string;
  conteudo: string;
  atualizadaEm: string;
}

export interface Orcamento {
  mensal: number;
}
