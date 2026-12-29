import { FREE_SHIPPING_THRESHOLD, PIX_DISCOUNT_RATE, formatBRL } from '../data/catalog';
import type {
  CartItem,
  OrderAddress,
  OrderCustomer,
  OrderRecord,
  PaymentMethod,
  PaymentStatus,
  Product,
  SizeOption,
} from '../types/store';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'Pix',
  credit: 'Cartão de Crédito',
  boleto: 'Boleto',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  approved: 'Aprovado',
  pending: 'Pendente',
  refused: 'Recusado',
};

export const PAYMENT_METHODS: PaymentMethod[] = ['pix', 'credit', 'boleto'];
export const PAYMENT_STATUSES: PaymentStatus[] = ['approved', 'pending', 'refused'];

/**
 * Pedido enriquecido usado pelo painel administrativo. Registros antigos
 * salvos apenas com os campos básicos continuam funcionando: os campos
 * ausentes são derivados com valores seguros.
 */
export interface DashboardOrder extends Omit<OrderRecord, 'address'> {
  createdAt: string;
  customer: OrderCustomer;
  address: OrderAddress | null;
  paymentStatus: PaymentStatus;
  installments: number;
  installmentValue: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCpf(raw: string): string {
  const digits = onlyDigits(raw);
  if (digits.length !== 11) return raw || '—';
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function formatPhone(raw: string): string {
  const digits = onlyDigits(raw);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return raw || '—';
}

export function whatsappLink(phone: string, message?: string): string {
  const digits = onlyDigits(phone);
  if (digits.length < 10) return '';
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${withCountry}${query}`;
}

export function formatCep(raw: string): string {
  const digits = onlyDigits(raw);
  if (digits.length !== 8) return raw || '—';
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatOrderNumber(id: string): string {
  return id.startsWith('#') ? id : `#${id}`;
}

export function formatOrderDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${day} às ${time}`;
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatInstallmentLabel(order: Pick<DashboardOrder, 'installments' | 'installmentValue'>): string {
  if (order.installments > 1) {
    return `${order.installments}x de ${formatBRL(order.installmentValue)}`;
  }
  return 'À vista';
}

export function isInstallmentPurchase(order: Pick<DashboardOrder, 'installments'>): boolean {
  return order.installments > 1;
}

export function resolveCreatedAt(order: OrderRecord): string {
  if (order.createdAt) {
    const parsed = new Date(order.createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  if (order.date) {
    const br = order.date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (br) {
      const parsed = new Date(Number(br[3]), Number(br[2]) - 1, Number(br[1]), 12, 0, 0);
      if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    }
    const parsed = new Date(order.date);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date(0).toISOString();
}

function resolvePaymentMethod(method: OrderRecord['paymentMethod']): PaymentMethod {
  if (method === 'boleto') return 'boleto';
  if (method === 'credit') return 'credit';
  return 'pix';
}

function resolvePaymentStatus(order: OrderRecord): PaymentStatus {
  if (order.paymentStatus) return order.paymentStatus;
  const label = normalizeSearchText(order.status ?? '');
  if (label.includes('recus') || label.includes('cancel') || label.includes('falh')) return 'refused';
  if (label.includes('aprov') || label.includes('pago') || label.includes('confirm')) return 'approved';
  return 'pending';
}

export function normalizeOrder(order: OrderRecord): DashboardOrder {
  const items: CartItem[] = Array.isArray(order.items) ? order.items : [];
  const paymentMethod = resolvePaymentMethod(order.paymentMethod);
  const paymentStatus = resolvePaymentStatus(order);

  const itemsSubtotal = roundMoney(
    items.reduce((acc, item) => acc + (item.product?.price ?? 0) * item.quantity, 0)
  );
  const subtotal =
    typeof order.subtotal === 'number' && Number.isFinite(order.subtotal)
      ? order.subtotal
      : itemsSubtotal;
  const discountAmount =
    typeof order.discountAmount === 'number' && Number.isFinite(order.discountAmount)
      ? order.discountAmount
      : 0;
  const shippingCost =
    typeof order.shippingCost === 'number' && Number.isFinite(order.shippingCost)
      ? order.shippingCost
      : 0;

  const rawInstallments = Number(order.installments);
  const installments =
    paymentMethod === 'credit' && Number.isFinite(rawInstallments) && rawInstallments >= 1
      ? Math.round(rawInstallments)
      : 1;
  const installmentValue =
    typeof order.installmentValue === 'number' &&
    Number.isFinite(order.installmentValue) &&
    order.installmentValue > 0
      ? order.installmentValue
      : roundMoney(order.total / installments);

  const customer: OrderCustomer = {
    fullName: order.customer?.fullName?.trim() || 'Cliente não informado',
    email: order.customer?.email?.trim() || '',
    phone: order.customer?.phone?.trim() || '',
    cpf: order.customer?.cpf?.trim() || '',
  };

  const address: OrderAddress | null = order.address
    ? { ...order.address, cep: order.address.cep || order.cep || '' }
    : null;

  return {
    ...order,
    items,
    createdAt: resolveCreatedAt(order),
    customer,
    address,
    paymentMethod,
    paymentStatus,
    installments,
    installmentValue,
    subtotal,
    discountAmount,
    shippingCost,
  };
}

interface DemoLine {
  productId: string;
  size?: SizeOption;
  color?: string;
  quantity: number;
}

interface DemoSpec {
  id: string;
  hoursAgo: number;
  customer: OrderCustomer;
  address: OrderAddress;
  lines: DemoLine[];
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  installments?: number;
  couponCode?: string;
  shippingMethod?: 'standard' | 'express';
}

const DEMO_SPECS: DemoSpec[] = [
  {
    id: 'AJ-482913',
    hoursAgo: 2,
    customer: {
      fullName: 'Ana Beatriz Souza',
      email: 'ana.beatriz.souza@email.com',
      phone: '(11) 98765-4321',
      cpf: '529.982.247-25',
    },
    address: {
      cep: '01424-001',
      street: 'Alameda Lorena',
      number: '1234',
      complement: 'Apto 52',
      neighborhood: 'Jardins',
      city: 'São Paulo',
      state: 'SP',
    },
    lines: [
      { productId: 'aj-001', size: 'M', color: 'Marfim Pérola', quantity: 1 },
      { productId: 'aj-008', size: 'M', color: 'Marfim Pérola', quantity: 1 },
    ],
    paymentMethod: 'pix',
    paymentStatus: 'approved',
  },
  {
    id: 'AJ-739154',
    hoursAgo: 6,
    customer: {
      fullName: 'Mariana Costa Ribeiro',
      email: 'mariana.ribeiro@email.com',
      phone: '(21) 99654-1122',
      cpf: '123.456.789-09',
    },
    address: {
      cep: '22410-002',
      street: 'Rua Visconde de Pirajá',
      number: '550',
      complement: 'Apto 801',
      neighborhood: 'Ipanema',
      city: 'Rio de Janeiro',
      state: 'RJ',
    },
    lines: [
      { productId: 'aj-003', size: 'G', color: 'Champagne', quantity: 1 },
      { productId: 'aj-005', size: 'Único', color: 'Areia Mineral', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'approved',
    installments: 3,
  },
  {
    id: 'AJ-105728',
    hoursAgo: 9,
    customer: {
      fullName: 'Juliana Andrade',
      email: 'juliana.andrade@email.com',
      phone: '(31) 98877-3344',
      cpf: '111.444.777-35',
    },
    address: {
      cep: '30130-005',
      street: 'Av. Afonso Pena',
      number: '1500',
      complement: 'Sala 4',
      neighborhood: 'Centro',
      city: 'Belo Horizonte',
      state: 'MG',
    },
    lines: [{ productId: 'aj-002', size: 'M', color: 'Vermelho Rubi', quantity: 1 }],
    paymentMethod: 'pix',
    paymentStatus: 'pending',
  },
  {
    id: 'AJ-628041',
    hoursAgo: 20,
    customer: {
      fullName: 'Camila Ferreira Lima',
      email: 'camila.lima@email.com',
      phone: '(41) 99123-7788',
      cpf: '390.533.447-05',
    },
    address: {
      cep: '80020-310',
      street: 'Rua XV de Novembro',
      number: '980',
      complement: 'Conj. 12',
      neighborhood: 'Centro',
      city: 'Curitiba',
      state: 'PR',
    },
    lines: [
      { productId: 'aj-004', size: 'P', color: 'Grafite Absoluto', quantity: 1 },
      { productId: 'aj-007', size: 'P', color: 'Marfim Pérola', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'refused',
    installments: 2,
  },
  {
    id: 'AJ-953870',
    hoursAgo: 30,
    customer: {
      fullName: 'Fernanda Martins Alves',
      email: 'fernanda.alves@email.com',
      phone: '(51) 98456-2210',
      cpf: '987.654.321-00',
    },
    address: {
      cep: '90020-010',
      street: 'Rua dos Andradas',
      number: '1450',
      complement: 'Loja 3',
      neighborhood: 'Centro Histórico',
      city: 'Porto Alegre',
      state: 'RS',
    },
    lines: [
      { productId: 'aj-006', size: 'G', color: 'Marfim Pérola', quantity: 1 },
      { productId: 'aj-008', size: 'G', color: 'Marfim Pérola', quantity: 2 },
    ],
    paymentMethod: 'boleto',
    paymentStatus: 'approved',
  },
  {
    id: 'AJ-271466',
    hoursAgo: 52,
    customer: {
      fullName: 'Patrícia Nogueira Braga',
      email: 'patricia.braga@email.com',
      phone: '(85) 99777-1500',
      cpf: '714.287.338-30',
    },
    address: {
      cep: '60165-121',
      street: 'Av. Beira Mar',
      number: '3200',
      complement: 'Apto 1402',
      neighborhood: 'Meireles',
      city: 'Fortaleza',
      state: 'CE',
    },
    lines: [
      { productId: 'aj-009', size: 'M', color: 'Champagne', quantity: 1 },
      { productId: 'aj-010', size: 'M', color: 'Champagne', quantity: 1 },
      { productId: 'aj-011', size: 'M', color: 'Grafite Absoluto', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'approved',
    installments: 6,
  },
  {
    id: 'AJ-840215',
    hoursAgo: 75,
    customer: {
      fullName: 'Larissa Mendes Rocha',
      email: 'larissa.rocha@email.com',
      phone: '(71) 98222-6644',
      cpf: '456.789.123-00',
    },
    address: {
      cep: '40020-000',
      street: 'Rua Chile',
      number: '88',
      neighborhood: 'Centro',
      city: 'Salvador',
      state: 'BA',
    },
    lines: [{ productId: 'aj-001', size: 'P', color: 'Marfim Pérola', quantity: 1 }],
    paymentMethod: 'boleto',
    paymentStatus: 'pending',
  },
  {
    id: 'AJ-396702',
    hoursAgo: 140,
    customer: {
      fullName: 'Beatriz Almeida Prado',
      email: 'beatriz.prado@email.com',
      phone: '(11) 97777-8899',
      cpf: '702.118.530-44',
    },
    address: {
      cep: '01426-001',
      street: 'Rua Oscar Freire',
      number: '760',
      complement: 'Bloco B, Apto 91',
      neighborhood: 'Jardim Paulista',
      city: 'São Paulo',
      state: 'SP',
    },
    lines: [
      { productId: 'aj-002', size: 'G', color: 'Vermelho Rubi', quantity: 1 },
      { productId: 'aj-006', size: 'G', color: 'Champagne', quantity: 1 },
    ],
    paymentMethod: 'pix',
    paymentStatus: 'approved',
    couponCode: 'ANNAJU10',
  },
  {
    id: 'AJ-517839',
    hoursAgo: 200,
    customer: {
      fullName: 'Renata Carvalho Dias',
      email: 'renata.dias@email.com',
      phone: '(48) 98811-4455',
      cpf: '285.409.172-88',
    },
    address: {
      cep: '88010-001',
      street: 'Rua Felipe Schmidt',
      number: '400',
      complement: 'Apto 603',
      neighborhood: 'Centro',
      city: 'Florianópolis',
      state: 'SC',
    },
    lines: [
      { productId: 'aj-012', size: 'M', color: 'Grafite Absoluto', quantity: 1 },
      { productId: 'aj-011', size: 'M', color: 'Grafite Absoluto', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'approved',
    installments: 1,
  },
  {
    id: 'AJ-764028',
    hoursAgo: 330,
    customer: {
      fullName: 'Isabela Moreira Tavares',
      email: 'isabela.tavares@email.com',
      phone: '(62) 99633-7788',
      cpf: '630.194.827-60',
    },
    address: {
      cep: '74210-100',
      street: 'Av. T-63',
      number: '1200',
      complement: 'Apto 74',
      neighborhood: 'Setor Bueno',
      city: 'Goiânia',
      state: 'GO',
    },
    lines: [
      { productId: 'aj-005', size: 'Único', color: 'Champagne', quantity: 1 },
      { productId: 'aj-007', size: 'M', color: 'Marfim Pérola', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'refused',
    installments: 4,
  },
  {
    id: 'AJ-209681',
    hoursAgo: 520,
    customer: {
      fullName: 'Vanessa Lopes Cardoso',
      email: 'vanessa.cardoso@email.com',
      phone: '(81) 98765-9900',
      cpf: '804.337.621-19',
    },
    address: {
      cep: '50050-050',
      street: 'Rua Aurora',
      number: '210',
      complement: 'Apto 302',
      neighborhood: 'Boa Vista',
      city: 'Recife',
      state: 'PE',
    },
    lines: [{ productId: 'aj-003', size: 'P', color: 'Grafite Absoluto', quantity: 1 }],
    paymentMethod: 'credit',
    paymentStatus: 'approved',
    installments: 2,
  },
  {
    id: 'AJ-931547',
    hoursAgo: 700,
    customer: {
      fullName: 'Gabriela Teixeira Nunes',
      email: 'gabriela.nunes@email.com',
      phone: '(19) 99111-2233',
      cpf: '159.753.486-22',
    },
    address: {
      cep: '13025-000',
      street: 'Av. Norte-Sul',
      number: '900',
      complement: 'Apto 1105',
      neighborhood: 'Cambuí',
      city: 'Campinas',
      state: 'SP',
    },
    lines: [
      { productId: 'aj-010', size: 'M', color: 'Champagne', quantity: 1 },
      { productId: 'aj-008', size: 'M', color: 'Marfim Pérola', quantity: 1 },
    ],
    paymentMethod: 'pix',
    paymentStatus: 'approved',
  },
  {
    id: 'AJ-645082',
    hoursAgo: 1440,
    customer: {
      fullName: 'Aline Duarte Batista',
      email: 'aline.batista@email.com',
      phone: '(11) 97444-5522',
      cpf: '357.951.486-33',
    },
    address: {
      cep: '01304-001',
      street: 'Rua Augusta',
      number: '2000',
      complement: 'Apto 58',
      neighborhood: 'Consolação',
      city: 'São Paulo',
      state: 'SP',
    },
    lines: [
      { productId: 'aj-004', size: 'M', color: 'Grafite Absoluto', quantity: 1 },
      { productId: 'aj-012', size: 'M', color: 'Grafite Absoluto', quantity: 1 },
    ],
    paymentMethod: 'credit',
    paymentStatus: 'approved',
    installments: 3,
  },
  {
    id: 'AJ-318750',
    hoursAgo: 2280,
    customer: {
      fullName: 'Tatiane Ribeiro Moura',
      email: 'tatiane.moura@email.com',
      phone: '(92) 98111-7799',
      cpf: '951.753.486-44',
    },
    address: {
      cep: '69010-001',
      street: 'Av. Eduardo Ribeiro',
      number: '620',
      complement: 'Sala 9',
      neighborhood: 'Centro',
      city: 'Manaus',
      state: 'AM',
    },
    lines: [
      { productId: 'aj-001', size: 'G', color: 'Marfim Pérola', quantity: 1 },
      { productId: 'aj-009', size: 'G', color: 'Champagne', quantity: 1 },
    ],
    paymentMethod: 'pix',
    paymentStatus: 'approved',
  },
];

function demoStatusLabel(method: PaymentMethod, status: PaymentStatus): string {
  if (method === 'pix') {
    if (status === 'approved') return 'Pagamento Pix aprovado';
    if (status === 'refused') return 'Pagamento Pix recusado';
    return 'Aguardando pagamento Pix';
  }
  if (method === 'boleto') {
    if (status === 'approved') return 'Pagamento aprovado';
    if (status === 'refused') return 'Boleto recusado';
    return 'Aguardando compensação do boleto';
  }
  if (status === 'approved') return 'Pagamento aprovado';
  if (status === 'refused') return 'Pagamento recusado';
  return 'Pagamento em análise';
}

/**
 * Gera pedidos ilustrativos para o painel quando ainda não há nenhum pedido
 * real salvo neste navegador. Nada é gravado no armazenamento local.
 */
export function buildDemoOrders(products: Product[]): DashboardOrder[] {
  if (products.length === 0) return [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const now = Date.now();

  return DEMO_SPECS.map((spec) => {
    const items: CartItem[] = spec.lines.map((line, index) => {
      const product = byId.get(line.productId) ?? products[index % products.length];
      const size: SizeOption =
        line.size && product.sizes.includes(line.size) ? line.size : product.sizes[0];
      const color =
        product.colors.find((option) => option.name === line.color) ?? product.colors[0];
      return {
        id: `${product.id}-${size}-${color.name}`,
        product,
        size,
        color,
        quantity: line.quantity,
      };
    });

    const subtotal = roundMoney(
      items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
    );
    const discountAmount = spec.couponCode ? roundMoney(subtotal * 0.1) : 0;
    const shippingMethod = spec.shippingMethod ?? 'standard';
    const qualifiesFree = subtotal - discountAmount >= FREE_SHIPPING_THRESHOLD;
    const shippingCost = qualifiesFree ? 0 : shippingMethod === 'express' ? 24.9 : 14.9;
    const beforePix = subtotal - discountAmount + shippingCost;
    const total =
      spec.paymentMethod === 'pix'
        ? roundMoney(beforePix * (1 - PIX_DISCOUNT_RATE))
        : beforePix;
    const installments =
      spec.paymentMethod === 'credit' && spec.installments && spec.installments > 1
        ? spec.installments
        : 1;
    const installmentValue = roundMoney(total / installments);
    const createdAtDate = new Date(now - spec.hoursAgo * 60 * 60 * 1000);

    return normalizeOrder({
      id: spec.id,
      date: createdAtDate.toLocaleDateString('pt-BR'),
      createdAt: createdAtDate.toISOString(),
      items,
      subtotal,
      discountAmount,
      couponCode: spec.couponCode ?? null,
      shippingCost,
      shippingMethod,
      total,
      paymentMethod: spec.paymentMethod,
      paymentStatus: spec.paymentStatus,
      installments,
      installmentValue,
      status: demoStatusLabel(spec.paymentMethod, spec.paymentStatus),
      cep: spec.address.cep,
      customer: spec.customer,
      address: spec.address,
    });
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
