// Mock data for the EBD management app.

export type Perfil = "Professor" | "Pastor" | "Superintendente";
export type Status = "Ativo" | "Inativo";
export type AulaStatus = "Agendada" | "Realizada" | "Cancelada" | "Troca Pendente";

export interface Classe {
  id: string;
  nome: string;
  descricao: string;
  status: Status;
  professoresCount: number;
  licoesCount: number;
}

export interface Professor {
  id: string;
  codigo: string;
  nome: string;
  email: string;
  telefone: string;
  classes: string[];
  perfil: Perfil;
  situacao: Status;
}

export interface Trimestre {
  id: string;
  numero: number;
  ano: number;
  titulo: string;
  dataInicial: string;
  dataFinal: string;
  aulasCount: number;
  status: "Ativo" | "Encerrado" | "Planejado";
}

export interface Licao {
  id: string;
  numero: number;
  titulo: string;
  classeId: string;
  trimestreId: string;
}

export interface Aula {
  id: string;
  numero: number;
  data: string;
  licaoId: string;
  professorId: string;
  classeId: string;
  trimestreId: string;
  status: AulaStatus;
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil | "Administrador";
  ultimoAcesso: string;
  situacao: Status;
}

export interface Troca {
  id: string;
  aulaId: string;
  professorAtualId: string;
  novoProfessorId: string;
  motivo: string;
  status: "Pendente" | "Aprovada" | "Rejeitada";
  data: string;
}

export const classes: Classe[] = [
  { id: "c1", nome: "Adultos", descricao: "Classe para membros adultos", status: "Ativo", professoresCount: 4, licoesCount: 13 },
  { id: "c2", nome: "Jovens", descricao: "Classe para jovens de 18 a 29 anos", status: "Ativo", professoresCount: 3, licoesCount: 13 },
  { id: "c3", nome: "Adolescentes", descricao: "Classe para adolescentes de 13 a 17 anos", status: "Ativo", professoresCount: 2, licoesCount: 13 },
  { id: "c4", nome: "Juniores", descricao: "Classe para pré-adolescentes", status: "Ativo", professoresCount: 2, licoesCount: 13 },
  { id: "c5", nome: "Crianças", descricao: "Classe infantil", status: "Ativo", professoresCount: 3, licoesCount: 13 },
];

export const professores: Professor[] = [
  { id: "p1", codigo: "PROF001", nome: "João Silva", email: "joao@ebd.com", telefone: "(11) 98765-4321", classes: ["c1"], perfil: "Professor", situacao: "Ativo" },
  { id: "p2", codigo: "PROF002", nome: "Maria Santos", email: "maria@ebd.com", telefone: "(11) 91234-5678", classes: ["c2", "c3"], perfil: "Professor", situacao: "Ativo" },
  { id: "p3", codigo: "PROF003", nome: "Pastor Pedro", email: "pedro@ebd.com", telefone: "(11) 99876-5432", classes: ["c1"], perfil: "Pastor", situacao: "Ativo" },
  { id: "p4", codigo: "PROF004", nome: "Ana Costa", email: "ana@ebd.com", telefone: "(11) 93456-7890", classes: ["c5"], perfil: "Professor", situacao: "Ativo" },
  { id: "p5", codigo: "PROF005", nome: "Carlos Souza", email: "carlos@ebd.com", telefone: "(11) 97654-3210", classes: ["c1", "c2"], perfil: "Superintendente", situacao: "Ativo" },
  { id: "p6", codigo: "PROF006", nome: "Beatriz Lima", email: "bia@ebd.com", telefone: "(11) 95678-1234", classes: ["c4"], perfil: "Professor", situacao: "Ativo" },
  { id: "p7", codigo: "PROF007", nome: "Rafael Oliveira", email: "rafael@ebd.com", telefone: "(11) 92345-6789", classes: ["c3", "c4"], perfil: "Professor", situacao: "Inativo" },
  { id: "p8", codigo: "PROF008", nome: "Juliana Alves", email: "juliana@ebd.com", telefone: "(11) 94567-8901", classes: ["c5"], perfil: "Professor", situacao: "Ativo" },
];

export const trimestres: Trimestre[] = [
  { id: "t1", numero: 1, ano: 2026, titulo: "A Fé em Ação", dataInicial: "2026-01-04", dataFinal: "2026-03-29", aulasCount: 13, status: "Ativo" },
  { id: "t2", numero: 4, ano: 2025, titulo: "Vivendo em Comunhão", dataInicial: "2025-10-05", dataFinal: "2025-12-28", aulasCount: 13, status: "Encerrado" },
  { id: "t3", numero: 3, ano: 2025, titulo: "As Cartas Pastorais", dataInicial: "2025-07-06", dataFinal: "2025-09-28", aulasCount: 13, status: "Encerrado" },
  { id: "t4", numero: 2, ano: 2026, titulo: "O Sermão do Monte", dataInicial: "2026-04-05", dataFinal: "2026-06-28", aulasCount: 13, status: "Planejado" },
];

export const licoes: Licao[] = Array.from({ length: 13 }, (_, i) => ({
  id: `l${i + 1}`,
  numero: i + 1,
  titulo: [
    "Fundamentos da Fé", "A Vida de Oração", "Frutos do Espírito", "O Amor de Cristo",
    "A Grande Comissão", "Perseverança", "Adoração Verdadeira", "Servir com Alegria",
    "Família Cristã", "Comunhão dos Santos", "Esperança Viva", "Testemunho Cristão", "A Volta de Cristo",
  ][i],
  classeId: "c1",
  trimestreId: "t1",
}));

function nextSundays(count: number, startFrom = new Date()): string[] {
  const days: string[] = [];
  const d = new Date(startFrom);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  for (let i = 0; i < count; i++) {
    days.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 7);
  }
  return days;
}

const sundays = nextSundays(13);

export const aulas: Aula[] = sundays.map((data, i) => ({
  id: `a${i + 1}`,
  numero: i + 1,
  data,
  licaoId: `l${i + 1}`,
  professorId: professores[i % 5].id,
  classeId: "c1",
  trimestreId: "t1",
  status: i === 0 ? "Agendada" : i < 3 ? "Agendada" : "Agendada",
}));

export const usuarios: Usuario[] = [
  { id: "u1", nome: "Admin Master", email: "admin@ebd.com", perfil: "Administrador", ultimoAcesso: "2026-01-02 09:15", situacao: "Ativo" },
  { id: "u2", nome: "João Silva", email: "joao@ebd.com", perfil: "Professor", ultimoAcesso: "2025-12-30 20:32", situacao: "Ativo" },
  { id: "u3", nome: "Pastor Pedro", email: "pedro@ebd.com", perfil: "Pastor", ultimoAcesso: "2026-01-01 08:00", situacao: "Ativo" },
  { id: "u4", nome: "Carlos Souza", email: "carlos@ebd.com", perfil: "Superintendente", ultimoAcesso: "2025-12-28 19:00", situacao: "Ativo" },
];

export const trocas: Troca[] = [
  { id: "tr1", aulaId: "a3", professorAtualId: "p1", novoProfessorId: "p2", motivo: "Viagem de trabalho", status: "Pendente", data: "2025-12-28" },
  { id: "tr2", aulaId: "a5", professorAtualId: "p3", novoProfessorId: "p5", motivo: "Compromisso familiar", status: "Pendente", data: "2025-12-29" },
  { id: "tr3", aulaId: "a2", professorAtualId: "p2", novoProfessorId: "p1", motivo: "Doença", status: "Aprovada", data: "2025-12-20" },
];

export function getClasseNome(id: string) {
  return classes.find((c) => c.id === id)?.nome ?? "-";
}
export function getProfessorNome(id: string) {
  return professores.find((p) => p.id === id)?.nome ?? "-";
}
export function getLicaoTitulo(id: string) {
  return licoes.find((l) => l.id === id)?.titulo ?? "-";
}
export function getTrimestreTitulo(id: string) {
  const t = trimestres.find((t) => t.id === id);
  return t ? `${t.numero}º Tri/${t.ano}` : "-";
}

export function getSundaysBetween(start: string, end: string): string[] {
  if (!start || !end) return [];
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime()) || s > e) return [];
  const out: string[] = [];
  const d = new Date(s);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  while (d <= e) {
    out.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 7);
  }
  return out;
}
