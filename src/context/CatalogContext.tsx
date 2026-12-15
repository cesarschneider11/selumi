"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Product,
  Scent,
  CartItem,
  StoreConfig,
  PaymentMethod,
  OrderData,
  OrderStatus,
  FinancialExpense,
  FinancialSale,
} from "@/types";
import {
  INITIAL_PRODUCTS,
  INITIAL_SCENTS,
  INITIAL_CONFIG,
} from "@/lib/constants";

type ArchiveType = "order" | "client" | "sale" | "expense";
type Trash = { orders: OrderData[]; sales: FinancialSale[]; expenses: FinancialExpense[] };

interface CatalogContextType {
  archiveReady: boolean;
  orderTrashReady: boolean;
  archivedClients: string[];
  trash: Trash;
  changeArchive: (type: ArchiveType, id: string, restore: boolean) => Promise<void>;
  products: Product[];
  scents: Scent[];
  config: StoreConfig;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  selectedProductForModal: Product | null;
  isCheckoutOpen: boolean;
  isAdminLoggedIn: boolean;
  orders: OrderData[];
  lastCompletedOrder: OrderData | null;
  isSuccessModalOpen: boolean;
  isLoading: boolean;

  // Financeiro
  expenses: FinancialExpense[];
  manualSales: FinancialSale[];
  addExpense: (expense: Omit<FinancialExpense, "id" | "createdAt">) => Promise<void>;
  updateExpense: (expense: FinancialExpense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addManualSale: (sale: Omit<FinancialSale, "id" | "createdAt">) => Promise<void>;
  updateManualSale: (sale: FinancialSale) => Promise<void>;
  deleteManualSale: (id: string) => Promise<void>;
  clearFinancialData: () => Promise<void>;

  addToCart: (product: Product, scent: Scent, quantity: number) => void;
  updateQuantity: (cartItemId: string, newQuantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  setIsCartOpen: (open: boolean) => void;

  openProductModal: (product: Product) => void;
  closeProductModal: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  closeSuccessModal: () => void;

  submitOrder: (order: {
    customerName: string;
    customerPhone?: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    isGift?: boolean;
    giftMessage?: string;
  }) => Promise<void>;
  generateWhatsAppLink: (orderData: OrderData) => string;
  getWhatsAppSupportLink: () => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  financialError: string;
  plansReady: boolean;
  legacyWarning: string;

  loginAdmin: (user: string, pass: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveScent: (scent: Scent) => Promise<void>;
  deleteScent: (scentId: string) => Promise<void>;
  saveConfig: (newConfig: StoreConfig) => Promise<void>;
  importCatalogData: (jsonData: string) => Promise<boolean>;
  exportCatalogData: () => string;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CART: "selumi_cart_v1",
  ADMIN_AUTH: "selumi_admin_auth_v1",
  EXPENSES: "selumi_financial_expenses_v1",
  MANUAL_SALES: "selumi_financial_sales_v1",
};

async function api(path: string, options?: RequestInit) {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    let msg = "Erro na requisição";
    try { const j = await res.json(); msg = j.error || msg; } catch {}
    throw new Error(msg);
  }
  return res.json().catch(() => ({}));
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [scents, setScents] = useState<Scent[]>(INITIAL_SCENTS);
  const [config, setConfig] = useState<StoreConfig>(INITIAL_CONFIG);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [expenses, setExpenses] = useState<FinancialExpense[]>([]);
  const [manualSales, setManualSales] = useState<FinancialSale[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [lastCompletedOrder, setLastCompletedOrder] = useState<OrderData | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const [orderTrashReady, setOrderTrashReady] = useState(false);
  const [archiveReady, setArchiveReady] = useState(false);
  const [archivedClients, setArchivedClients] = useState<string[]>([]);
  const [trash, setTrash] = useState<Trash>({ orders: [], sales: [], expenses: [] });
  const [plansReady, setPlansReady] = useState(false);
  const [legacyWarning, setLegacyWarning] = useState("");
  const [financialError, setFinancialError] = useState("Carregando histórico…");
  const requestId = React.useRef(0);
  const refreshCatalog = useCallback(async () => {
    try {
      const data = await api("/api/catalog");
      if (data.config) setConfig(data.config);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.scents)) setScents(data.scents);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
    if (sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) !== "true") return;
    const id = ++requestId.current;
    setFinancialError("Carregando histórico…");
    try {
      const res = await fetch("/api/admin/financial", { cache: "no-store" });
      if (id !== requestId.current) return;
      if (res.status === 401) {
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        setIsAdminLoggedIn(false);
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (id !== requestId.current) return;
      setPlansReady(data.plansReady);
      setArchiveReady(data.archiveReady);
      setOrderTrashReady(data.orderTrashReady);
      setArchivedClients(data.archivedClients);
      setTrash(data.trash);
      try {
        const missing = (key: string, remote: { id: string }[]) => {
          const ids = new Set(remote.map(row => row.id));
          const local: { id: string }[] = JSON.parse(localStorage.getItem(key) ?? "[]");
          return local.filter(row => !ids.has(row.id)).length;
        };
        const sales = missing(STORAGE_KEYS.MANUAL_SALES, data.manualSales.concat(data.trash.sales));
        const expenses = missing(STORAGE_KEYS.EXPENSES, data.expenses.concat(data.trash.expenses));
        setLegacyWarning(sales || expenses
          ? "Este navegador tem " + sales + " venda(s) e " + expenses + " despesa(s) sem ID correspondente no servidor. Podem incluir exemplos ou exclusões antigas. Exporte o backup antes de limpar o navegador. Esses registros não entram nos totais."
          : "");
      } catch {
        setLegacyWarning("Não foi possível comparar o histórico local. Preserve os dados deste navegador.");
      }
      setOrders(data.orders);
      setExpenses(data.expenses);
      setManualSales(data.manualSales);
      setFinancialError("");
    } catch {
      if (id === requestId.current) setFinancialError("Não foi possível conferir o histórico. Recarregue antes de continuar.");
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedAdminAuth = sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      if (savedAdminAuth === "true") setIsAdminLoggedIn(true);

    } catch (e) {
      console.error("Erro ao carregar dados locais:", e);
    } finally {
      setIsLoaded(true);
    }
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (!isLoaded) return;
    try { localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)); } catch (e) { console.error(e); }
  }, [cart, isLoaded]);

  const addToCart = (product: Product, scent: Scent, quantity: number) => {
    const cartItemId = `${product.id}__${scent.id}`;
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex((item) => item.id === cartItemId);
      if (existingItemIndex > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingItemIndex].quantity + quantity;
        updated[existingItemIndex] = { ...updated[existingItemIndex], quantity: newQty, totalPrice: newQty * product.price };
        return updated;
      } else {
        const newItem: CartItem = { id: cartItemId, product, scent, quantity, unitPrice: product.price, totalPrice: quantity * product.price };
        return [...prevCart, newItem];
      }
    });
    setIsCartOpen(true);
    setSelectedProductForModal(null);
  };

  const updateQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) { removeFromCart(cartItemId); return; }
    setCart((prevCart) => prevCart.map((item) => item.id === cartItemId ? { ...item, quantity: newQuantity, totalPrice: newQuantity * item.unitPrice } : item));
  };

  const removeFromCart = (cartItemId: string) => setCart((prevCart) => prevCart.filter((item) => item.id !== cartItemId));
  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  const openProductModal = (product: Product) => setSelectedProductForModal(product);
  const closeProductModal = () => setSelectedProductForModal(null);
  const openCheckout = () => { setIsCartOpen(false); setIsCheckoutOpen(true); };
  const closeCheckout = () => setIsCheckoutOpen(false);
  const closeSuccessModal = () => setIsSuccessModalOpen(false);

  const formatCurrency = (val: number) => val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const generateWhatsAppMessage = (orderData: OrderData): string => {
    const paymentLabels: Record<PaymentMethod, string> = {
      pix: "PIX",
      cash: "Dinheiro na entrega / retirada presencial",
      card_future: "Cartão / Mercado Pago (Em breve)",
    };
    let msg = `🕯️ *NOVO PEDIDO — SELUMI*\n`;
    msg += `_Luz que acolhe_\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
    msg += `👤 *Cliente:* ${orderData.customerName.trim()}\n`;
    if (orderData.customerPhone) msg += `📱 *Telefone:* ${orderData.customerPhone.trim()}\n`;
    msg += `\n📦 *Itens Escolhidos:*\n`;
    orderData.items.forEach((item, index) => {
      msg += `\n*${index + 1}. ${item.product.name}* (x${item.quantity})\n`;
      msg += `   └ *Aroma:* ${item.scent.name}\n`;
      msg += `   └ *Valor unitário:* ${formatCurrency(item.unitPrice)}\n`;
      msg += `   └ *Subtotal:* ${formatCurrency(item.totalPrice)}\n`;
    });
    msg += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💰 *VALOR TOTAL:* ${formatCurrency(orderData.total)}\n`;
    msg += `💳 *Forma de Pagamento:* ${paymentLabels[orderData.paymentMethod] || orderData.paymentMethod}\n`;
    if (orderData.paymentMethod === "pix") {
      const pixKey = config.pixKey?.trim();
      const pixKeyType = config.pixKeyType?.trim();
      if (pixKey) {
        msg += `🔑 *Chave Pix (${pixKeyType || "chave"}):* ${pixKey}\n`;
      }
      msg += `📎 *Comprovante:* vou colar o comprovante do Pix logo abaixo desta mensagem.\n`;
    }
    if (orderData.notes && orderData.notes.trim()) msg += `📝 *Observações / Detalhes:* ${orderData.notes.trim()}\n`;
    if (orderData.isGift) {
      msg += `🎁 *Embalagem para Presente:* Sim\n`;
      if (orderData.giftMessage && orderData.giftMessage.trim()) msg += `💌 *Dedicatória:* "${orderData.giftMessage.trim()}"\n`;
    }
    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `Olá, acabei de montar meu pedido pelo catálogo digital da Selumi! Gostaria de confirmar a disponibilidade e combinar os detalhes da entrega/retirada. ✨`;
    return msg;
  };

  const generateWhatsAppLink = (orderData: OrderData): string => {
    const cleanNumber = config.whatsappNumber.replace(/\D/g, "");
    const message = encodeURIComponent(generateWhatsAppMessage(orderData));
    return `https://wa.me/${cleanNumber}?text=${message}`;
  };

  const getWhatsAppSupportLink = (): string => {
    const cleanNumber = config.whatsappNumber.replace(/\D/g, "");
    const message = encodeURIComponent(`Olá! Estava navegando no catálogo digital da Selumi e gostaria de tirar uma dúvida ou saber mais sobre as velas aromáticas. ✨`);
    return `https://wa.me/${cleanNumber}?text=${message}`;
  };

  const submitOrder = async (orderInput: {
    customerName: string;
    customerPhone?: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    isGift?: boolean;
    giftMessage?: string;
  }) => {
    const orderData: OrderData = {
      ...orderInput,
      id: `order-${Date.now()}`,
      status: "pendente",
      items: [...cart],
      total: cartTotal,
      createdAt: new Date().toISOString(),
    };
    try {
      const result = await api("/api/orders", { method: "POST", body: JSON.stringify(orderData) });
      orderData.id = result.order.id;
    } catch (e) {
      console.error(e);
      alert("Não foi possível confirmar seu pedido. Seu carrinho foi mantido.");
      return;
    }
    setOrders((prev) => [orderData, ...prev]);
    setLastCompletedOrder(orderData);
    setIsCheckoutOpen(false);
    setIsSuccessModalOpen(true);
    const waLink = generateWhatsAppLink(orderData);
    window.open(waLink, "_blank", "noopener,noreferrer");
    clearCart();
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord)));
    try { await api("/api/admin/orders", { method: "PATCH", body: JSON.stringify({ id: orderId, status }) }); } catch (e) { console.error(e); await refreshCatalog(); }
  };

  const loginAdmin = async (user: string, pass: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: user, password: pass }) });
      if (res.ok) { setIsAdminLoggedIn(true); sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, "true"); await refreshCatalog(); return true; }
      return false;
    } catch { return false; }
  };

  const logoutAdmin = async () => {
    ++requestId.current;
    setTrash({ orders: [], sales: [], expenses: [] }); setArchivedClients([]); setArchiveReady(false); setOrderTrashReady(false);
    setOrders([]); setExpenses([]); setManualSales([]);
    setFinancialError("Carregando histórico…");
    try { await fetch("/api/admin/logout", { method: "POST" }); } catch {}
    setIsAdminLoggedIn(false);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  };

  const saveProduct = async (product: Product) => {
    setProducts((prev) => { const idx = prev.findIndex((p) => p.id === product.id); if (idx > -1) { const u = [...prev]; u[idx] = product; return u; } return [product, ...prev]; });
    try { await api("/api/admin/products", { method: "POST", body: JSON.stringify(product) }); } catch (e) { console.error(e); await refreshCatalog(); }
  };

  const deleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    try { await api(`/api/admin/products?id=${encodeURIComponent(productId)}`, { method: "DELETE" }); } catch (e) { console.error(e); await refreshCatalog(); }
  };

  const saveScent = async (scent: Scent) => {
    setScents((prev) => { const idx = prev.findIndex((s) => s.id === scent.id); if (idx > -1) { const u = [...prev]; u[idx] = scent; return u; } return [...prev, scent]; });
    try { await api("/api/admin/scents", { method: "POST", body: JSON.stringify(scent) }); } catch (e) { console.error(e); await refreshCatalog(); }
  };

  const deleteScent = async (scentId: string) => {
    setScents((prev) => prev.filter((s) => s.id !== scentId));
    try { await api(`/api/admin/scents?id=${encodeURIComponent(scentId)}`, { method: "DELETE" }); } catch (e) { console.error(e); await refreshCatalog(); }
  };

  const saveConfig = async (newConfig: StoreConfig) => {
    setConfig(newConfig);
    try { await api("/api/admin/config", { method: "POST", body: JSON.stringify(newConfig) }); } catch (e) { console.error(e); await refreshCatalog(); throw e; }
  };


  const addExpense = async (exp: Omit<FinancialExpense, "id" | "createdAt">) => {
    const newExp: FinancialExpense = {
      ...exp,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    await api("/api/admin/financial", {
      method: "POST",
      body: JSON.stringify({ type: "expense", create: true, data: newExp }),
    });
    setExpenses((prev) => [newExp, ...prev]);
  };

  const updateExpense = async (exp: FinancialExpense) => {
    await api("/api/admin/financial", {
      method: "POST",
      body: JSON.stringify({ type: "expense", data: exp }),
    });
    setExpenses((prev) => prev.map((item) => (item.id === exp.id ? exp : item)));
  };

  async function changeArchive(type: ArchiveType, id: string, restore: boolean) {
    if (type === "order" ? !orderTrashReady : !archiveReady) throw new Error("Lixeira indisponível.");
    const order = (restore ? trash.orders : orders).find(item => item.id === id);
    if (type === "order" && !order) throw new Error("Pedido indisponível.");
    const sale = (restore ? trash.sales : manualSales).find(item => item.id === id);
    const expense = (restore ? trash.expenses : expenses).find(item => item.id === id);
    await api("/api/admin/financial", {
      method: "PATCH",
      body: JSON.stringify({ type, id, restore, version: sale?.plan?.version, status: order?.status }),
    });
    if (type === "order" && order) {
      setOrders(prev => restore ? [order,...prev].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)) : prev.filter(item => item.id !== id));
      setTrash(prev => ({ ...prev, orders: restore ? prev.orders.filter(item => item.id !== id) : [order,...prev.orders] }));
    } else if (type === "client") {
      setArchivedClients(prev => restore ? prev.filter(key => key !== id) : [...prev,id]);
    } else if (type === "sale" && sale) {
      setManualSales(prev => restore ? [sale,...prev] : prev.filter(item => item.id !== id));
      setTrash(prev => ({ ...prev, sales: restore ? prev.sales.filter(item => item.id !== id) : [sale,...prev.sales] }));
    } else if (type === "expense" && expense) {
      setExpenses(prev => restore ? [expense,...prev] : prev.filter(item => item.id !== id));
      setTrash(prev => ({ ...prev, expenses: restore ? prev.expenses.filter(item => item.id !== id) : [expense,...prev.expenses] }));
    }
  }

  const deleteExpense = (id: string) => changeArchive("expense", id, false);

  const addManualSale = async (sale: Omit<FinancialSale, "id" | "createdAt">) => {
    const newSale: FinancialSale = {
      ...sale,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    await api("/api/admin/financial", {
      method: "POST",
      body: JSON.stringify({ type: "sale", create: true, data: newSale }),
    });
    setManualSales((prev) => [newSale, ...prev]);
  };

  const updateManualSale = async (sale: FinancialSale) => {
    await api("/api/admin/financial", {
      method: "POST",
      body: JSON.stringify({ type: "sale", data: sale }),
    });
    setManualSales((prev) => prev.map((item) => (item.id === sale.id ? sale : item)));
  };

  const deleteManualSale = (id: string) => changeArchive("sale", id, false);

  const clearFinancialData = async () => {
    setExpenses([]);
    setManualSales([]);
  };

  const exportCatalogData = (): string =>
    JSON.stringify({ products, scents, config, expenses, manualSales, orders, trash, archivedClients,
      legacyBrowser: { expenses: localStorage.getItem(STORAGE_KEYS.EXPENSES), sales: localStorage.getItem(STORAGE_KEYS.MANUAL_SALES) } }, null, 2);

  const importCatalogData = async (jsonData: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.config) await saveConfig(parsed.config);
      if (Array.isArray(parsed.products)) { for (const p of parsed.products) await saveProduct(p); }
      if (Array.isArray(parsed.scents)) { for (const s of parsed.scents) await saveScent(s); }
      await refreshCatalog();
      return true;
    } catch (e) { console.error("Falha ao importar JSON:", e); return false; }
  };

  return (
    <CatalogContext.Provider
      value={{
        products, scents, config, cart, cartCount, cartTotal, isCartOpen,
        selectedProductForModal, isCheckoutOpen, isAdminLoggedIn, orders,
        lastCompletedOrder, isSuccessModalOpen, isLoading,
        expenses, manualSales,
        addExpense, updateExpense, deleteExpense,
        addManualSale, updateManualSale, deleteManualSale, clearFinancialData,
        addToCart, updateQuantity, removeFromCart, clearCart, setIsCartOpen,
        openProductModal, closeProductModal, openCheckout, closeCheckout, closeSuccessModal,
        submitOrder, generateWhatsAppLink, getWhatsAppSupportLink, updateOrderStatus, financialError, plansReady, legacyWarning, archiveReady, orderTrashReady, archivedClients, changeArchive, trash,
        loginAdmin, logoutAdmin, saveProduct, deleteProduct, saveScent, deleteScent, saveConfig,
        exportCatalogData, importCatalogData, refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useCatalog deve ser usado dentro de um CatalogProvider");
  return context;
};
