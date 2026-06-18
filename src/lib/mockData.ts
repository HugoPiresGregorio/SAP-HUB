export type Prioridade = 'alta' | 'media' | 'baixa';
export type StatusEvento = 'nao_iniciado' | 'em_andamento' | 'concluido';

export interface Evento {
  id: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horarioInicio: string; // HH:mm
  horarioFim: string; // HH:mm
  local: string;
  responsavel: string;
  prioridade: Prioridade;
  status: StatusEvento;
  observacoes: string;
}

export interface Sistema {
  id: string;
  nome: string;
  descricao: string;
  categoria: string;
  statusOnline: boolean;
  ultimoAcesso: string; // ISO date string
  url: string;
  favorito: boolean;
}

export interface Notificacao {
  id: string;
  tipo: 'evento' | 'mudanca' | 'comentario' | 'sistema';
  titulo: string;
  mensagem: string;
  lida: boolean;
  criadaEm: string; // ISO date string
}

export interface Observacao {
  id: string;
  texto: string;
  autor: string;
  criadaEm: string; // ISO date string
}

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const MOCK_EVENTOS: Evento[] = [
  {
    id: 'e1',
    titulo: 'Reunião de Alinhamento - Q3',
    data: formatDate(today),
    horarioInicio: '09:00',
    horarioFim: '10:30',
    local: 'Sala Alpha',
    responsavel: 'Carlos Mendes',
    prioridade: 'alta',
    status: 'concluido',
    observacoes: 'Apresentar resultados preliminares.',
  },
  {
    id: 'e2',
    titulo: 'Review de Código SAP',
    data: formatDate(today),
    horarioInicio: '11:00',
    horarioFim: '12:00',
    local: 'Teams',
    responsavel: 'Ana Souza',
    prioridade: 'media',
    status: 'em_andamento',
    observacoes: 'Revisar PRs pendentes da semana.',
  },
  {
    id: 'e3',
    titulo: 'Treinamento de Segurança',
    data: formatDate(today),
    horarioInicio: '14:00',
    horarioFim: '16:00',
    local: 'Auditório',
    responsavel: 'RH Corp',
    prioridade: 'baixa',
    status: 'nao_iniciado',
    observacoes: 'Obrigatório para novos colaboradores.',
  },
  {
    id: 'e4',
    titulo: 'Aprovação de Orçamento',
    data: formatDate(addDays(today, 1)),
    horarioInicio: '10:00',
    horarioFim: '11:00',
    local: 'Sala Beta',
    responsavel: 'Diretoria Financeira',
    prioridade: 'alta',
    status: 'nao_iniciado',
    observacoes: 'Levar planilhas impressas.',
  },
  {
    id: 'e5',
    titulo: 'Sync Equipe Comercial',
    data: formatDate(addDays(today, 2)),
    horarioInicio: '09:00',
    horarioFim: '10:00',
    local: 'Teams',
    responsavel: 'Roberto Lima',
    prioridade: 'media',
    status: 'nao_iniciado',
    observacoes: '',
  },
  {
    id: 'e6',
    titulo: 'Manutenção Servidor',
    data: formatDate(addDays(today, 3)),
    horarioInicio: '23:00',
    horarioFim: '02:00',
    local: 'Data Center',
    responsavel: 'Equipe de TI',
    prioridade: 'alta',
    status: 'nao_iniciado',
    observacoes: 'Haverá downtime no ERP.',
  },
  {
    id: 'e7',
    titulo: 'Onboarding Fornecedores',
    data: formatDate(addDays(today, 4)),
    horarioInicio: '15:00',
    horarioFim: '17:00',
    local: 'Sala Alpha',
    responsavel: 'Luiza Alves',
    prioridade: 'media',
    status: 'nao_iniciado',
    observacoes: '',
  },
  {
    id: 'e8',
    titulo: 'Fechamento do Mês',
    data: formatDate(addDays(today, 6)),
    horarioInicio: '08:00',
    horarioFim: '18:00',
    local: 'Escritório Central',
    responsavel: 'Financeiro',
    prioridade: 'alta',
    status: 'nao_iniciado',
    observacoes: 'Todos da equipe presencialmente.',
  },
];

export const MOCK_SISTEMAS: Sistema[] = [
  { id: 's1', nome: 'SAP ERP', descricao: 'Gestão integrada de recursos', categoria: 'Financeiro', statusOnline: true, ultimoAcesso: new Date().toISOString(), url: '#', favorito: true },
  { id: 's2', nome: 'Salesforce', descricao: 'CRM e Gestão de Vendas', categoria: 'Comercial', statusOnline: true, ultimoAcesso: addDays(new Date(), -1).toISOString(), url: '#', favorito: true },
  { id: 's3', nome: 'Workday', descricao: 'Gestão de Capital Humano', categoria: 'RH', statusOnline: true, ultimoAcesso: addDays(new Date(), -2).toISOString(), url: '#', favorito: false },
  { id: 's4', nome: 'Jira', descricao: 'Gestão de Projetos e Chamados', categoria: 'Operações', statusOnline: true, ultimoAcesso: new Date().toISOString(), url: '#', favorito: true },
  { id: 's5', nome: 'Zendesk', descricao: 'Atendimento ao Cliente', categoria: 'Atendimento', statusOnline: false, ultimoAcesso: addDays(new Date(), -5).toISOString(), url: '#', favorito: false },
  { id: 's6', nome: 'Confluence', descricao: 'Base de Conhecimento', categoria: 'Documentação', statusOnline: true, ultimoAcesso: addDays(new Date(), -1).toISOString(), url: '#', favorito: false },
  { id: 's7', nome: 'Power BI', descricao: 'Dashboards e Relatórios', categoria: 'Financeiro', statusOnline: true, ultimoAcesso: new Date().toISOString(), url: '#', favorito: true },
  { id: 's8', nome: 'Totvs', descricao: 'Sistema de Retaguarda', categoria: 'Operações', statusOnline: true, ultimoAcesso: addDays(new Date(), -3).toISOString(), url: '#', favorito: false },
  { id: 's9', nome: 'Gupy', descricao: 'Recrutamento e Seleção', categoria: 'RH', statusOnline: true, ultimoAcesso: addDays(new Date(), -10).toISOString(), url: '#', favorito: false },
  { id: 's10', nome: 'Pipedrive', descricao: 'Gestão de Funil de Vendas', categoria: 'Comercial', statusOnline: true, ultimoAcesso: new Date().toISOString(), url: '#', favorito: false },
  { id: 's11', nome: 'Intercom', descricao: 'Suporte Multicanal', categoria: 'Atendimento', statusOnline: true, ultimoAcesso: addDays(new Date(), -1).toISOString(), url: '#', favorito: true },
  { id: 's12', nome: 'SharePoint', descricao: 'Gestão de Documentos Corporativos', categoria: 'Documentação', statusOnline: false, ultimoAcesso: addDays(new Date(), -2).toISOString(), url: '#', favorito: false },
];

export const MOCK_NOTIFICACOES: Notificacao[] = [
  { id: 'n1', tipo: 'evento', titulo: 'Evento Próximo', mensagem: 'Reunião de Alinhamento começa em 15 minutos.', lida: false, criadaEm: new Date().toISOString() },
  { id: 'n2', tipo: 'sistema', titulo: 'Sistema Indisponível', mensagem: 'Zendesk está passando por instabilidade.', lida: false, criadaEm: addDays(new Date(), -1).toISOString() },
  { id: 'n3', tipo: 'comentario', titulo: 'Novo Comentário', mensagem: 'Ana Souza comentou no evento "Review de Código".', lida: false, criadaEm: addDays(new Date(), -1).toISOString() },
  { id: 'n4', tipo: 'mudanca', titulo: 'Mudança de Horário', mensagem: 'A "Sync Equipe Comercial" foi remarcada para 09:00.', lida: true, criadaEm: addDays(new Date(), -2).toISOString() },
  { id: 'n5', tipo: 'evento', titulo: 'Evento Cancelado', mensagem: 'A reunião com Fornecedores foi cancelada.', lida: true, criadaEm: addDays(new Date(), -2).toISOString() },
  { id: 'n6', tipo: 'sistema', titulo: 'Atualização Concluída', mensagem: 'SAP ERP atualizado para a versão 2.4.1.', lida: true, criadaEm: addDays(new Date(), -3).toISOString() },
];

export const MOCK_OBSERVACOES: Observacao[] = [
  { id: 'o1', texto: 'Lembrar de aprovar as notas de despesa do time até sexta-feira.', autor: 'Você', criadaEm: new Date().toISOString() },
  { id: 'o2', texto: 'Solicitar nova licença do Power BI para o João.', autor: 'Você', criadaEm: addDays(new Date(), -1).toISOString() },
  { id: 'o3', texto: 'Revisar metas trimestrais antes da reunião de diretoria.', autor: 'Você', criadaEm: addDays(new Date(), -2).toISOString() },
];
