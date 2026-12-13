import { Product, Scent, StoreConfig, OrderData, FinancialExpense, FinancialSale, ExpenseCategory, SaleChannel } from "@/types";

export type DbConfig = {
  id: number;
  store_name: string;
  tagline: string | null;
  whatsapp_number: string;
  welcome_message: string | null;
  pix_key: string | null;
  pix_key_type: string | null;
  is_open: boolean;
  city_state: string | null;
  instagram_url: string | null;
};

export type DbProduct = {
  id: string;
  name: string;
  subtitle: string | null;
  price: number | string;
  cost_price: number | string | null;
  description: string | null;
  details: string[] | null;
  image_url: string | null;
  category: string | null;
  available: boolean;
  featured: boolean | null;
  sort_order?: number | null;
};

export type DbScent = {
  id: string;
  name: string;
  description: string | null;
  tags: string[] | null;
  available: boolean;
};

export type DbOrder = {
  id: string;
  customer_name: string;
  customer_phone: string | null;
  payment_method: string;
  notes: string | null;
  is_gift: boolean;
  gift_message: string | null;
  items: any;
  total: number | string;
  status: string;
  created_at: string;
};

export type DbExpense = {
  id: string;
  description: string;
  category: string;
  amount: number | string;
  quantity: number | string;
  unit: string | null;
  date: string;
  supplier: string | null;
  notes: string | null;
  created_at: string;
};

export type DbSale = {
  plan?: FinancialSale["plan"] | null;
  id: string;
  product_name: string;
  product_id: string | null;
  scent_name: string | null;
  quantity: number | string;
  unit_price: number | string;
  total_amount: number | string;
  date: string;
  channel: string;
  payment_method: string;
  customer_name: string | null;
  customer_phone: string | null;
  notes: string | null;
  created_at: string;
};

export function fromDbConfig(r: DbConfig): StoreConfig {
  return {
    storeName: r.store_name,
    tagline: r.tagline ?? "",
    whatsappNumber: r.whatsapp_number,
    welcomeMessage: r.welcome_message ?? "",
    pixKey: r.pix_key ?? "",
    pixKeyType: r.pix_key_type ?? "",
    isOpen: r.is_open,
    cityState: r.city_state ?? "",
    instagramUrl: r.instagram_url ?? undefined,
  };
}

export function toDbConfig(c: StoreConfig): Omit<DbConfig, "id"> & { id: number } {
  return {
    id: 1,
    store_name: c.storeName,
    tagline: c.tagline || null,
    whatsapp_number: c.whatsappNumber,
    welcome_message: c.welcomeMessage || null,
    pix_key: c.pixKey || null,
    pix_key_type: c.pixKeyType || null,
    is_open: c.isOpen,
    city_state: c.cityState || null,
    instagram_url: c.instagramUrl || null,
  };
}

export function fromDbProduct(r: DbProduct): Product {
  const isBest = Boolean(r.featured);
  return {
    id: r.id,
    name: r.name,
    subtitle: r.subtitle ?? undefined,
    price: Number(r.price),
    costPrice: r.cost_price !== null && r.cost_price !== undefined ? Number(r.cost_price) : undefined,
    description: r.description ?? "",
    details: Array.isArray(r.details) ? r.details : [],
    imageUrl: r.image_url ?? "",
    category: r.category ?? "",
    available: r.available,
    featured: isBest,
    isBestSeller: isBest,
  };
}

export function toDbProduct(p: Product, sortOrder = 0): DbProduct {
  const isBest = p.isBestSeller !== undefined ? Boolean(p.isBestSeller) : Boolean(p.featured);
  return {
    id: p.id,
    name: p.name,
    subtitle: p.subtitle ?? null,
    price: p.price,
    cost_price: p.costPrice ?? null,
    description: p.description ?? null,
    details: p.details ?? [],
    image_url: p.imageUrl ?? null,
    category: p.category ?? null,
    available: p.available,
    featured: isBest,
    sort_order: sortOrder,
  };
}

export function fromDbScent(r: DbScent): Scent {
  const tags = Array.isArray(r.tags) ? r.tags : [];
  const isBest = tags.some((t) => typeof t === "string" && (t.toLowerCase() === "mais vendida" || t.toLowerCase() === "+ vendida"));
  return {
    id: r.id,
    name: r.name,
    description: r.description ?? "",
    tags,
    available: r.available,
    isBestSeller: isBest,
  };
}

export function toDbScent(s: Scent): DbScent {
  const currentTags = Array.isArray(s.tags) ? [...s.tags] : [];
  const filteredTags = currentTags.filter((t) => typeof t === "string" && t.toLowerCase() !== "mais vendida" && t.toLowerCase() !== "+ vendida");
  if (s.isBestSeller) {
    filteredTags.unshift("+ Vendida");
  }
  return {
    id: s.id,
    name: s.name,
    description: s.description ?? null,
    tags: filteredTags,
    available: s.available,
  };
}

export function fromDbOrder(r: DbOrder): OrderData {
  return {
    id: r.id,
    customerName: r.customer_name,
    customerPhone: r.customer_phone ?? undefined,
    paymentMethod: r.payment_method as any,
    notes: r.notes ?? undefined,
    isGift: r.is_gift,
    giftMessage: r.gift_message ?? undefined,
    items: Array.isArray(r.items) ? r.items : [],
    total: Number(r.total),
    status: r.status as any,
    createdAt: r.created_at,
  };
}

export function toDbOrder(o: OrderData): DbOrder {
  return {
    id: o.id || `order-${Date.now()}`,
    customer_name: o.customerName,
    customer_phone: o.customerPhone ?? null,
    payment_method: o.paymentMethod,
    notes: o.notes ?? null,
    is_gift: !!o.isGift,
    gift_message: o.giftMessage ?? null,
    items: o.items ?? [],
    total: o.total,
    status: o.status || "pendente",
    created_at: o.createdAt || new Date().toISOString(),
  };
}

export function fromDbExpense(r: DbExpense): FinancialExpense {
  return {
    id: r.id,
    description: r.description,
    category: (r.category as ExpenseCategory) || "outros",
    amount: Number(r.amount) || 0,
    quantity: Number(r.quantity) || 1,
    unit: r.unit ?? undefined,
    date: r.date,
    supplier: r.supplier ?? undefined,
    notes: r.notes ?? undefined,
    createdAt: r.created_at,
  };
}

export function toDbExpense(e: FinancialExpense): DbExpense {
  return {
    id: e.id || `exp-${Date.now()}`,
    description: e.description,
    category: e.category,
    amount: e.amount,
    quantity: e.quantity,
    unit: e.unit ?? null,
    date: e.date,
    supplier: e.supplier ?? null,
    notes: e.notes ?? null,
    created_at: e.createdAt || new Date().toISOString(),
  };
}

export function fromDbSale(r: DbSale): FinancialSale {
  return {
    id: r.id,
    plan: r.plan ?? undefined,
    productName: r.product_name,
    productId: r.product_id ?? undefined,
    scentName: r.scent_name ?? undefined,
    quantity: Number(r.quantity) || 1,
    unitPrice: Number(r.unit_price) || 0,
    totalAmount: Number(r.total_amount) || 0,
    date: r.date,
    channel: (r.channel as SaleChannel) || "whatsapp",
    paymentMethod: r.payment_method || "pix",
    customerName: r.customer_name ?? undefined,
    customerPhone: r.customer_phone ?? undefined,
    notes: r.notes ?? undefined,
    createdAt: r.created_at,
  };
}

export function toDbSale(s: FinancialSale): DbSale {
  return {
    id: s.id || `sale-${Date.now()}`,
    ...(s.plan && { plan: s.plan }),
    product_name: s.productName,
    product_id: s.productId ?? null,
    scent_name: s.scentName ?? null,
    quantity: s.quantity,
    unit_price: s.unitPrice,
    total_amount: s.totalAmount,
    date: s.date,
    channel: s.channel,
    payment_method: s.paymentMethod,
    customer_name: s.customerName ?? null,
    customer_phone: s.customerPhone ?? null,
    notes: s.notes ?? null,
    created_at: s.createdAt || new Date().toISOString(),
  };
}
