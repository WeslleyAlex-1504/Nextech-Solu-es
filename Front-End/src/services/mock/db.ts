import type { Asset, MaintenanceRecord, Ticket, User } from '@/types'

// Dados de exemplo em memória. Recarregar a página reinicia tudo.
// Logins de teste (senha de todos: 123456):
//   admin@prisma.test | tecnico@prisma.test | consulta@prisma.test

const agora = new Date().toISOString()

export const users: (User & { password: string })[] = [
  { id: 1, name: 'Ana Admin', email: 'admin@prisma.test', role: 'admin', active: true, password: '123456' },
  { id: 2, name: 'Tiago Técnico', email: 'tecnico@prisma.test', role: 'tecnico', active: true, password: '123456' },
  { id: 3, name: 'Carla Consulta', email: 'consulta@prisma.test', role: 'consulta', active: true, password: '123456' },
]

function asset(
  id: number,
  code: string,
  manufacturer: string,
  model: string,
  processor: string,
  ram_gb: number,
  storage_info: string,
  operating_system: string,
  location: string,
  responsible: string,
  status: Asset['status'],
): Asset {
  return {
    id,
    code,
    type: 'computador',
    category: 'computadores',
    manufacturer,
    model,
    gpu: null,
    motherboard: null,
    vram: null,
    processor,
    ram_gb,
    storage_info,
    operating_system,
    location,
    responsible,
    status,
    notes: null,
    created_at: agora, updated_at: agora, deleted_at: null,
  }
}

export const assets: Asset[] = [
  asset(1, 'PAT-0001', 'Dell', 'OptiPlex 3080', 'Intel Core i5-10500', 8, 'SSD 256 GB', 'Windows 11 Pro', 'Sala 1', 'Marcos Lima', 'em_uso'),
  asset(2, 'PAT-0002', 'Dell', 'OptiPlex 3080', 'Intel Core i5-10500', 8, 'SSD 256 GB', 'Windows 11 Pro', 'Sala 1', 'Paula Souza', 'em_uso'),
  asset(3, 'PAT-0003', 'Lenovo', 'ThinkCentre M70s', 'Intel Core i3-10100', 8, 'SSD 240 GB', 'Windows 10 Pro', 'Sala 2', 'João Reis', 'em_uso'),
  asset(4, 'PAT-0004', 'HP', 'ProDesk 400 G7', 'Intel Core i5-10500', 16, 'SSD 512 GB', 'Windows 11 Pro', 'Sala 2', 'Bianca Alves', 'disponivel'),
  asset(5, 'PAT-0005', 'Dell', 'OptiPlex 3070', 'Intel Core i5-9500', 8, 'SSD 256 GB', 'Ubuntu 22.04 LTS', 'Laboratório', 'Equipe de TI', 'em_uso'),
  asset(6, 'PAT-0006', 'Lenovo', 'ThinkCentre M720', 'Intel Core i5-8400', 8, 'HDD 500 GB', 'Linux Mint 21', 'Laboratório', 'Equipe de TI', 'em_manutencao'),
  asset(7, 'SRV-0001', 'Dell', 'PowerEdge T150', 'Intel Xeon E-2314', 32, '2x HDD 1 TB (RAID 1)', 'Ubuntu Server 22.04', 'Sala de servidores', 'Equipe de TI', 'em_uso'),
]

export const maintenances: MaintenanceRecord[] = [
  {
    id: 1, asset_id: 6, ticket_id: 1,
    problem: 'Computador não liga', intervention_date: '2026-11-20',
    procedure: 'Troca da fonte de alimentação', result: 'Equipamento voltou a ligar; aguardando testes',
    technician_id: 2, technician: { id: 2, name: 'Tiago Técnico' },
    created_at: agora, updated_at: agora,
  },
  {
    id: 2, asset_id: 1, ticket_id: null,
    problem: 'Lentidão no sistema', intervention_date: '2026-10-05',
    procedure: 'Limpeza de disco e atualização do Windows', result: 'Desempenho normalizado',
    technician_id: 2, technician: { id: 2, name: 'Tiago Técnico' },
    created_at: agora, updated_at: agora,
  },
]

export const tickets: Ticket[] = [
  {
    id: 1, protocol: 'OS-2026-001', asset_id: 6,
    title: 'PC do laboratório não liga', description: 'Ao apertar o botão nada acontece.',
    priority: 'alta', status: 'em_atendimento', opened_by: 1, assigned_to: 2, closed_at: null,
    created_at: agora, updated_at: agora, asset: { id: 6, code: 'PAT-0006', model: 'ThinkCentre M720' },
  },
  {
    id: 2, protocol: 'OS-2026-002', asset_id: 1,
    title: 'Lentidão ao abrir programas', description: 'Demora mais de um minuto para abrir o navegador.',
    priority: 'media', status: 'encerrado', opened_by: 1, assigned_to: 2, closed_at: agora,
    created_at: agora, updated_at: agora, asset: { id: 1, code: 'PAT-0001', model: 'OptiPlex 3080' },
  },
]

// contadores para novos registros
export const counters = { asset: 8, maintenance: 3, ticket: 3, user: 4 }
