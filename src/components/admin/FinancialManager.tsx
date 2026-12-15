"use client";

import { OrderDesk } from "./OrderDesk";
import React, { useState, useMemo, useRef } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Filter,
  ShoppingBag,
  Package,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Check,
  X,
  Flame,
  MessageCircle,
  Search,
  Tag,
  Store,
  Layers,
  HelpCircle,
  CreditCard,
  MapPin,
  Clock,
  ChevronDown,
  Calculator,
  Target,
} from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { FinancialExpense, FinancialSale, ExpenseCategory, SaleChannel, Product } from "@/types";

const CATEGORY_LABELS: Record<ExpenseCategory, { label: string; color: string; icon: string }> = {
  cera: { label: "Cera Vegetal", color: "bg-amber-100 text-amber-800 border-amber-200", icon: "🕯️" },
  essencia: { label: "Essências / Aromas", color: "bg-purple-100 text-purple-800 border-purple-200", icon: "🌸" },
  recipiente: { label: "Potes / Vidros / Formas", color: "bg-blue-100 text-blue-800 border-blue-200", icon: "🏺" },
  pavio: { label: "Pavios & Ilhoses", color: "bg-orange-100 text-orange-800 border-orange-200", icon: "✨" },
  embalagem: { label: "Embalagens & Etiquetas", color: "bg-pink-100 text-pink-800 border-pink-200", icon: "🎁" },
  equipamento: { label: "Equipamentos / Utensílios", color: "bg-teal-100 text-teal-800 border-teal-200", icon: "🥣" },
  marketing: { label: "Marketing & Anúncios", color: "bg-indigo-100 text-indigo-800 border-indigo-200", icon: "📣" },
  outros: { label: "Outros Insumos", color: "bg-gray-100 text-gray-800 border-gray-200", icon: "📦" },
};

const CHANNEL_LABELS: Record<SaleChannel, { label: string; color: string; icon: string }> = {
  whatsapp: { label: "WhatsApp Direto", color: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: "💬" },
  presencial: { label: "Presencial / Ateliê", color: "bg-amber-100 text-amber-800 border-amber-200", icon: "🏠" },
  feira: { label: "Feira / Bazar", color: "bg-purple-100 text-purple-800 border-purple-200", icon: "🎪" },
  instagram: { label: "Instagram Direct", color: "bg-pink-100 text-pink-800 border-pink-200", icon: "📸" },
  encomenda: { label: "Encomenda Especial", color: "bg-blue-100 text-blue-800 border-blue-200", icon: "🎀" },
  site: { label: "Catálogo Digital", color: "bg-stone-100 text-stone-800 border-stone-200", icon: "🌐" },
  outro: { label: "Outro Canal", color: "bg-gray-100 text-gray-800 border-gray-200", icon: "🏷️" },
};

const PAYMENT_OPTIONS = [
  { id: "pix", label: "PIX", icon: "⚡" },
  { id: "dinheiro", label: "Dinheiro", icon: "💵" },
  { id: "cartao_credito", label: "Cartão Crédito", icon: "💳" },
  { id: "cartao_debito", label: "Cartão Débito", icon: "💳" },
  { id: "outro", label: "Outro", icon: "📝" },
];

const QUICK_EXPENSE_SUGGESTIONS = [
  { desc: "Cera de Coco e Soja Vegetal (5kg)", cat: "cera" as ExpenseCategory, unit: "kg", qty: "5" },
  { desc: "Essência Peter Paiva (250ml)", cat: "essencia" as ExpenseCategory, unit: "un", qty: "1" },
  { desc: "Copos de Vidro com Tampa de Madeira", cat: "recipiente" as ExpenseCategory, unit: "un", qty: "10" },
  { desc: "Pavios 100% Algodão c/ Ilhós (50 un)", cat: "pavio" as ExpenseCategory, unit: "pct", qty: "1" },
  { desc: "Caixas Kraft para Presente com Seda", cat: "embalagem" as ExpenseCategory, unit: "un", qty: "20" },
  { desc: "Rótulos Adesivos Personalizados Selumi", cat: "embalagem" as ExpenseCategory, unit: "un", qty: "50" },
];

export const FinancialManager: React.FC = () => {
  const {
    financialError,
    expenses,
    manualSales,
    orders,
    products,
    scents,
    addExpense,
    updateExpense,
    archiveReady,
    deleteExpense,
    addManualSale,
    updateManualSale,
    deleteManualSale,
  } = useCatalog();

  // Tab interna: Resumo/DRE, Vendas ou Despesas
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "sales" | "expenses" | "analysis" | "calculator">("overview");

  // Filtro de Período
  const currentMonthStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }, []);

  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [includeSiteOrders, setIncludeSiteOrders] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Painéis de Formulário Expandidos (sem modais flutuantes claustrofóbicos!)
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FinancialExpense | null>(null);

  const [isSaleFormOpen, setIsSaleFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<FinancialSale | null>(null);

  // Refs para auto-scroll suave até o formulário quando abrir
  const expenseFormRef = useRef<HTMLDivElement>(null);
  const saleFormRef = useRef<HTMLDivElement>(null);

  // Estados de formulário para Despesa
  const [expenseForm, setExpenseForm] = useState({
    description: "",
    category: "cera" as ExpenseCategory,
    amount: "",
    quantity: "1",
    unit: "unidades",
    date: new Date().toISOString().slice(0, 10),
    supplier: "",
    notes: "",
  });

  // Estados de formulário para Venda
  const [saleForm, setSaleForm] = useState({
    productName: "",
    productId: "",
    scentName: "",
    quantity: "1",
    unitPrice: "50",
    totalAmount: "50",
    date: new Date().toISOString().slice(0, 10),
    channel: "whatsapp" as SaleChannel,
    paymentMethod: "pix",
    customerName: "",
    customerPhone: "",
    notes: "",
  });

  // Estados da Calculadora de Preço
  const [calculatorForm, setCalculatorForm] = useState({
    costPrice: 17.5,
    targetMargin: 65,
    rounding: "90" as "none" | "90" | "99" | "50" | "00",
    compareProductId: "",
  });

  const calculatorRoundOptions = [
    { value: "none" as const, label: "Sem arredondamento", icon: "🔢" },
    { value: "90" as const, label: "Terminar em 90", icon: "💰" },
    { value: "99" as const, label: "Terminar em 99", icon: "💰" },
    { value: "50" as const, label: "Terminar em 50", icon: "💰" },
    { value: "00" as const, label: "Terminar em 00", icon: "💰" },
  ];

  const rawSuggestedPrice = useMemo(() => {
    if (calculatorForm.costPrice <= 0) return 0;
    return calculatorForm.costPrice / (1 - calculatorForm.targetMargin / 100);
  }, [calculatorForm.costPrice, calculatorForm.targetMargin]);

  const suggestedPrice = useMemo(() => {
    const raw = rawSuggestedPrice;
    switch (calculatorForm.rounding) {
      case "90":
        return Math.floor(raw * 10) / 10 + 0.9;
      case "99":
        return Math.floor(raw) + 0.99;
      case "50":
        return Math.floor(raw * 2) / 2 + 0.5;
      case "00":
        return Math.ceil(raw);
      default:
        return raw;
    }
  }, [rawSuggestedPrice, calculatorForm.rounding]);

  const roi = useMemo(() => {
    if (calculatorForm.costPrice <= 0) return 0;
    return ((suggestedPrice - calculatorForm.costPrice) / calculatorForm.costPrice) * 100;
  }, [suggestedPrice, calculatorForm.costPrice]);

  const selectedProduct = useMemo(() => {
    if (!calculatorForm.compareProductId) return null;
    return products.find((p) => p.id === calculatorForm.compareProductId) || null;
  }, [products, calculatorForm.compareProductId]);

  // Formatação de Moeda
  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  // Lista de meses disponíveis para filtro
  const availableMonths = useMemo(() => {
    const dates = [
      ...expenses.map((e) => e.date?.slice(0, 7)),
      ...manualSales.map((s) => s.date?.slice(0, 7)),
      ...orders.map((o) => o.createdAt?.slice(0, 7)),
    ].filter(Boolean);
    const unique = Array.from(new Set(dates)).sort().reverse();
    if (!unique.includes(currentMonthStr)) unique.unshift(currentMonthStr);
    return unique;
  }, [expenses, manualSales, orders, currentMonthStr]);

  // Filtragem de Despesas por Período
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchPeriod =
        periodFilter === "all" ||
        (periodFilter === "current_month" && e.date?.startsWith(currentMonthStr)) ||
        e.date?.startsWith(periodFilter);

      const matchSearch =
        !searchTerm ||
        e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.supplier && e.supplier.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchPeriod && matchSearch;
    });
  }, [expenses, periodFilter, currentMonthStr, searchTerm]);

  // Filtragem de Vendas Manuais por Período
  const filteredManualSales = useMemo(() => {
    return manualSales.filter((s) => {
      const matchPeriod =
        periodFilter === "all" ||
        (periodFilter === "current_month" && s.date?.startsWith(currentMonthStr)) ||
        s.date?.startsWith(periodFilter);

      const matchSearch =
        !searchTerm ||
        s.plan?.items.some(i => i.scentName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.customerName && s.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.scentName && s.scentName.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchPeriod && matchSearch;
    });
  }, [manualSales, periodFilter, currentMonthStr, searchTerm]);

  // Filtragem de Pedidos do Site por Período
  const filteredSiteOrders = useMemo(() => {
    if (!includeSiteOrders) return [];
    return orders.filter((o) => {
      if (o.status !== "confirmado" && o.status !== "entregue") return false;
      const date = o.createdAt ? o.createdAt.slice(0, 7) : "";
      if (periodFilter === "all") return true;
      if (periodFilter === "current_month") return date === currentMonthStr;
      return date === periodFilter;
    });
  }, [orders, periodFilter, currentMonthStr, includeSiteOrders]);

  // Cálculos Financeiros Consolidados
  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  }, [filteredExpenses]);

  const totalManualSalesRevenue = useMemo(() => {
    return filteredManualSales.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);
  }, [filteredManualSales]);

  const totalSiteOrdersRevenue = useMemo(() => {
    return filteredSiteOrders.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  }, [filteredSiteOrders]);

  const totalRevenue = totalManualSalesRevenue + totalSiteOrdersRevenue;
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Unidades vendidas no período
  const totalCandlesSold = useMemo(() => {
    const fromManual = filteredManualSales.reduce((acc, s) => acc + (Number(s.quantity) || 0), 0);
    const fromSite = filteredSiteOrders.reduce((acc, o) => {
      return acc + (o.items ? o.items.reduce((sAcc, it) => sAcc + it.quantity, 0) : 0);
    }, 0);
    return fromManual + fromSite;
  }, [filteredManualSales, filteredSiteOrders]);

  // Ticket médio por venda
  const totalTransactionsCount = filteredManualSales.length + filteredSiteOrders.length;
  const averageTicket = totalTransactionsCount > 0 ? totalRevenue / totalTransactionsCount : 0;

  // Distribuição de Despesas por Categoria
  const expensesByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      const cat = e.category || "outros";
      map[cat] = (map[cat] || 0) + (Number(e.amount) || 0);
    });
    return map;
  }, [filteredExpenses]);

  // Distribuição de Vendas por Canal
  const salesByChannel = useMemo(() => {
    const map: Record<string, number> = {};
    filteredManualSales.forEach((s) => {
      const ch = s.channel || "whatsapp";
      map[ch] = (map[ch] || 0) + (Number(s.totalAmount) || 0);
    });
    if (includeSiteOrders && totalSiteOrdersRevenue > 0) {
      map["site"] = (map["site"] || 0) + totalSiteOrdersRevenue;
    }
    return map;
  }, [filteredManualSales, includeSiteOrders, totalSiteOrdersRevenue]);

  // ===== ANÁLISE DE PRODUTOS (ROI, Margem, Custo) =====
  const productAnalysis = useMemo(() => {
    return products
      .filter((p) => p.available)
      .map((p) => {
        const cost = p.costPrice ?? p.price * 0.35; // fallback 35% se não informado
        const revenue = p.price;
        const profit = revenue - cost;
        const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
        const roi = cost > 0 ? (profit / cost) * 100 : 0;
        const isEstimated = p.costPrice === undefined;

        // Vendas no período filtrado para este produto
        const manualSalesForProduct = filteredManualSales.flatMap(s => s.plan?.items ?? [{ ...s, productId: s.productId ?? "", scentName: s.scentName ?? "" }]).filter(
          (s) => s.productId ? s.productId === p.id : s.productName === p.name
        );
        const siteOrdersForProduct = filteredSiteOrders.filter((o) =>
          o.items?.some((it: any) => it.product?.id === p.id || it.product?.name === p.name)
        );

        const unitsSoldManual = manualSalesForProduct.reduce((acc, s) => acc + (Number(s.quantity) || 0), 0);
        const unitsSoldSite = siteOrdersForProduct.reduce((acc, o) =>
          acc + (o.items?.reduce((sAcc: number, it: any) => {
            if (it.product?.id === p.id || it.product?.name === p.name) return sAcc + it.quantity;
            return sAcc;
          }, 0) || 0), 0);
        const totalUnitsSold = unitsSoldManual + unitsSoldSite;

        const revenueManual = manualSalesForProduct.reduce((acc, s) => acc + (Number(s.totalAmount) || 0), 0);
        const revenueSite = siteOrdersForProduct.reduce((acc, o) =>
          acc + (o.items?.reduce((sAcc: number, it: any) => {
            if (it.product?.id === p.id || it.product?.name === p.name) return sAcc + it.quantity * it.unitPrice;
            return sAcc;
          }, 0) || 0), 0);
        const totalRevenueProduct = revenueManual + revenueSite;
        const totalCostProduct = totalUnitsSold * cost;
        const totalProfitProduct = totalRevenueProduct - totalCostProduct;

        return {
          product: p,
          cost,
          revenue,
          profit,
          margin,
          roi,
          isEstimated,
          totalUnitsSold,
          totalRevenueProduct,
          totalCostProduct,
          totalProfitProduct,
        };
      })
      .sort((a, b) => b.totalProfitProduct - a.totalProfitProduct); // ordenar por lucro total desc
  }, [products, filteredManualSales, filteredSiteOrders]);

  // Custos Fixos Mensais (equipamento + marketing + outros com qty=1)
  const fixedMonthlyCosts = useMemo(() => {
    const fixedCategories: ExpenseCategory[] = ["equipamento", "marketing", "outros"];
    return filteredExpenses
      .filter((e) => fixedCategories.includes(e.category) && (e.quantity || 1) === 1)
      .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  }, [filteredExpenses]);

  // Break-even: qtd velas para cobrir custos fixos
  const avgMarginPerCandle = useMemo(() => {
    const withCost = productAnalysis.filter((p) => !p.isEstimated || p.cost > 0);
    if (withCost.length === 0) return 0;
    const totalProfit = withCost.reduce((acc, p) => acc + p.profit, 0);
    return totalProfit / withCost.length;
  }, [productAnalysis]);

  const breakEvenUnits = useMemo(() => {
    if (avgMarginPerCandle <= 0) return null;
    return Math.ceil(fixedMonthlyCosts / avgMarginPerCandle);
  }, [fixedMonthlyCosts, avgMarginPerCandle]);

  // Custo médio por vela (ponderado por vendas)
  const avgCostPerCandle = useMemo(() => {
    const soldProducts = productAnalysis.filter((p) => p.totalUnitsSold > 0);
    if (soldProducts.length === 0) return 0;
    const totalCost = soldProducts.reduce((acc, p) => acc + p.totalCostProduct, 0);
    const totalUnits = soldProducts.reduce((acc, p) => acc + p.totalUnitsSold, 0);
    return totalUnits > 0 ? totalCost / totalUnits : 0;
  }, [productAnalysis]);

  // Margem média ponderada
  const avgMarginPct = useMemo(() => {
    const soldProducts = productAnalysis.filter((p) => p.totalUnitsSold > 0);
    if (soldProducts.length === 0) return profitMargin; // fallback para margem geral
    const totalRevenue = soldProducts.reduce((acc, p) => acc + p.totalRevenueProduct, 0);
    const totalProfit = soldProducts.reduce((acc, p) => acc + p.totalProfitProduct, 0);
    return totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  }, [productAnalysis, profitMargin]);

  // Handlers para Despesa
  const handleOpenNewExpense = () => {
    setEditingExpense(null);
    setExpenseForm({
      description: "",
      category: "cera",
      amount: "",
      quantity: "1",
      unit: "kg",
      date: new Date().toISOString().slice(0, 10),
      supplier: "",
      notes: "",
    });
    setIsExpenseFormOpen(true);
    setTimeout(() => {
      expenseFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleEditExpense = (exp: FinancialExpense) => {
    setEditingExpense(exp);
    setExpenseForm({
      description: exp.description,
      category: exp.category,
      amount: String(exp.amount),
      quantity: String(exp.quantity || 1),
      unit: exp.unit || "unidades",
      date: exp.date || new Date().toISOString().slice(0, 10),
      supplier: exp.supplier || "",
      notes: exp.notes || "",
    });
    setIsExpenseFormOpen(true);
    setTimeout(() => {
      expenseFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.description.trim() || !expenseForm.amount) return;

    const data = {
      description: expenseForm.description.trim(),
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount.replace(",", ".")) || 0,
      quantity: parseFloat(expenseForm.quantity.replace(",", ".")) || 1,
      unit: expenseForm.unit.trim() || "unidades",
      date: expenseForm.date,
      supplier: expenseForm.supplier.trim() || undefined,
      notes: expenseForm.notes.trim() || undefined,
    };

    try {
      if (editingExpense) {
        await updateExpense({ ...editingExpense, ...data });
      } else {
        await addExpense(data);
      }
      setIsExpenseFormOpen(false);
    } catch { alert("Gravação não confirmada. Confira a conexão e o histórico antes de reenviar."); }
  };

  // Handlers para Venda
  const handleOpenNewSale = () => {
    setEditingSale(null);
    const defaultProd = products[0];
    const defaultScent = scents[0];
    const price = defaultProd?.price || 50;

    setSaleForm({
      productName: defaultProd?.name || "Vela Artesanal",
      productId: defaultProd?.id || "",
      scentName: defaultScent?.name || "",
      quantity: "1",
      unitPrice: String(price),
      totalAmount: String(price),
      date: new Date().toISOString().slice(0, 10),
      channel: "whatsapp",
      paymentMethod: "pix",
      customerName: "",
      customerPhone: "",
      notes: "",
    });
    setIsSaleFormOpen(true);
    setTimeout(() => {
      saleFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleEditSale = (sale: FinancialSale) => {
    setEditingSale(sale);
    setSaleForm({
      productName: sale.productName,
      productId: sale.productId || "",
      scentName: sale.scentName || "",
      quantity: String(sale.quantity),
      unitPrice: String(sale.unitPrice),
      totalAmount: String(sale.totalAmount),
      date: sale.date || new Date().toISOString().slice(0, 10),
      channel: sale.channel,
      paymentMethod: sale.paymentMethod,
      customerName: sale.customerName || "",
      customerPhone: sale.customerPhone || "",
      notes: sale.notes || "",
    });
    setIsSaleFormOpen(true);
    setTimeout(() => {
      saleFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleSelectProductChange = (prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      const q = parseFloat(saleForm.quantity) || 1;
      setSaleForm((prev) => ({
        ...prev,
        productId: prod.id,
        productName: prod.name,
        unitPrice: String(prod.price),
        totalAmount: String((prod.price * q).toFixed(2)),
      }));
    } else {
      setSaleForm((prev) => ({ ...prev, productId: "", productName: "" }));
    }
  };

  const handleSaleQuantityChange = (qVal: string) => {
    const q = parseFloat(qVal) || 1;
    const u = parseFloat(saleForm.unitPrice.replace(",", ".")) || 0;
    setSaleForm((prev) => ({
      ...prev,
      quantity: qVal,
      totalAmount: String((q * u).toFixed(2)),
    }));
  };

  const handleSaleUnitPriceChange = (uVal: string) => {
    const u = parseFloat(uVal.replace(",", ".")) || 0;
    const q = parseFloat(saleForm.quantity) || 1;
    setSaleForm((prev) => ({
      ...prev,
      unitPrice: uVal,
      totalAmount: String((q * u).toFixed(2)),
    }));
  };

  const handleSaveSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleForm.productName.trim() || !saleForm.totalAmount) return;

    const data = {
      productName: saleForm.productName.trim(),
      productId: saleForm.productId || undefined,
      scentName: saleForm.scentName.trim() || undefined,
      quantity: parseFloat(saleForm.quantity) || 1,
      unitPrice: parseFloat(saleForm.unitPrice.replace(",", ".")) || 0,
      totalAmount: parseFloat(saleForm.totalAmount.replace(",", ".")) || 0,
      date: saleForm.date,
      channel: saleForm.channel,
      paymentMethod: saleForm.paymentMethod,
      customerName: saleForm.customerName.trim() || undefined,
      customerPhone: saleForm.customerPhone.trim() || undefined,
      notes: saleForm.notes.trim() || undefined,
    };

    try {
      if (editingSale) {
        await updateManualSale({ ...editingSale, ...data });
      } else {
        await addManualSale(data);
      }
      setIsSaleFormOpen(false);
    } catch { alert("Gravação não confirmada. Confira a conexão e o histórico antes de reenviar."); }
  };

  if (financialError) return null;
  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <OrderDesk />
      {/* --- CABEÇALHO & FILTRO DE PERÍODO --- */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCCF] shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 rounded-2xl bg-[#FAF7F2] text-[#B87333]">
                <DollarSign className="w-5 h-5" />
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#332219]">
                Gestão financeira
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#6E5D53]">
              Pedidos pendentes do site ficam fora dos totais. Vendas registradas não comprovam recebimento.
            </p>
          </div>

          {/* Atalhos Rápidos no Topo */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setActiveSubTab("sales");
                handleOpenNewSale();
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Venda simples</span>
            </button>

            <button
              onClick={() => {
                setActiveSubTab("expenses");
                handleOpenNewExpense();
              }}
              className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Comprar Insumo</span>
            </button>
          </div>
        </div>

        {/* Barra de Filtros */}
        <div className="mt-5 pt-4 border-t border-[#F4ECE1] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#6E5D53] font-semibold flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#B87333]" />
              Filtrar Período:
            </span>

            <button
              onClick={() => setPeriodFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                periodFilter === "all"
                  ? "bg-[#332219] text-white"
                  : "bg-[#FAF7F2] text-[#6E5D53] hover:bg-[#F4ECE1]"
              }`}
            >
              Todo o Histórico
            </button>

            <button
              onClick={() => setPeriodFilter("current_month")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                periodFilter === "current_month"
                  ? "bg-[#332219] text-white"
                  : "bg-[#FAF7F2] text-[#6E5D53] hover:bg-[#F4ECE1]"
              }`}
            >
              Este Mês Atual
            </button>

            {availableMonths.length > 0 && (
              <select
                value={periodFilter.includes("-") ? periodFilter : ""}
                onChange={(e) => {
                  if (e.target.value) setPeriodFilter(e.target.value);
                }}
                className="px-3 py-1.5 rounded-xl text-xs bg-[#FAF7F2] border border-[#E8DCCF] text-[#332219] font-medium outline-hidden cursor-pointer"
              >
                <option value="">Escolher Mês...</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-[#6E5D53] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeSiteOrders}
              onChange={(e) => setIncludeSiteOrders(e.target.checked)}
              className="accent-[#B87333] w-4 h-4 rounded cursor-pointer"
            />
            <span>Somar vendas do catálogo online no faturamento</span>
          </label>
        </div>
      </div>

      {/* --- CARDS DE INDICADORES (KPIs) --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Faturamento Bruto */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Faturamento Bruto</span>
            <span className="p-2 rounded-2xl bg-emerald-50 text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#332219]">
            {formatCurrency(totalRevenue)}
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>{totalTransactionsCount} transação(ões)</span>
            <span className="text-emerald-700 font-semibold">{totalCandlesSold} velas</span>
          </div>
        </div>

        {/* Card 2: Despesas / Insumos */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Gastos com Insumos</span>
            <span className="p-2 rounded-2xl bg-amber-50 text-amber-600">
              <ArrowDownRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#332219]">
            {formatCurrency(totalExpenses)}
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>{filteredExpenses.length} compras de insumos</span>
            <span className="text-amber-800 font-semibold">Custo de produção</span>
          </div>
        </div>

        {/* Card 3: Lucro Líquido */}
        <div
          className={`rounded-3xl p-5 border shadow-2xs transition-shadow ${
            netProfit >= 0
              ? "bg-gradient-to-br from-emerald-50/70 to-white border-emerald-200"
              : "bg-gradient-to-br from-red-50/70 to-white border-red-200"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Vendas menos despesas</span>
            <span
              className={`p-2 rounded-2xl ${
                netProfit >= 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
              }`}
            >
              {netProfit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </span>
          </div>
          <div
            className={`text-2xl sm:text-3xl font-bold ${
              netProfit >= 0 ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {formatCurrency(netProfit)}
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>Resultado sobre vendas:</span>
            <span
              className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                netProfit >= 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
              }`}
            >
              {profitMargin.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 4: Ticket Médio */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-[#B87333] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Ticket Médio</span>
            <span className="p-2 rounded-2xl bg-[#FAF7F2] text-[#B87333]">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#332219]">
            {formatCurrency(averageTicket)}
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>Média por pedido</span>
            <span className="text-[#B87333] font-semibold">{totalCandlesSold} velas vendidas</span>
          </div>
        </div>
      </div>

      {/* --- SUB-NAVEGAÇÃO INTERNA (DRE / VENDAS / INSUMOS / ANÁLISE / CALCULADORA) --- */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DCCF] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab("overview")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === "overview"
                ? "bg-[#332219] text-white shadow-xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Visão DRE & Balanço</span>
          </button>

          <button
            onClick={() => setActiveSubTab("sales")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === "sales"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
            <span>Vendas Realizadas ({filteredManualSales.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("expenses")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === "expenses"
                ? "bg-[#B87333] text-white shadow-xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <Package className="w-4 h-4 text-amber-600" />
            <span>Compras de Insumos ({filteredExpenses.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("analysis")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === "analysis"
                ? "bg-[#B87333] text-white shadow-xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <TrendingUp className="w-4 h-4 text-[#B87333]" />
            <span>Análise de Produtos</span>
          </button>

          <button
            onClick={() => setActiveSubTab("calculator")}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === "calculator"
                ? "bg-[#332219] text-white shadow-xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <Calculator className="w-4 h-4 text-[#B87333]" />
            <span>Calculadora de Preço</span>
          </button>
        </div>

        {/* Busca por texto */}
        {(activeSubTab === "sales" || activeSubTab === "expenses" || activeSubTab === "analysis") && (
          <div className="relative w-full sm:w-auto">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeSubTab === "sales"
                  ? "Buscar vela, aroma ou cliente..."
                  : activeSubTab === "analysis"
                  ? "Buscar produto..."
                  : "Buscar insumo ou fornecedor..."
              }
              className="w-full sm:w-64 pl-8 pr-3 py-2 text-xs rounded-xl border border-[#E8DCCF] bg-white text-[#332219] focus:border-[#B87333] outline-hidden shadow-2xs"
            />
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* --- ABA 1: VISÃO DRE & BALANÇO --- */}
      {/* ======================================================== */}
      {activeSubTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Demonstrativo DRE Simplificado */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-7 border border-[#E8DCCF] shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4ECE1]">
              <h3 className="font-serif text-xl font-bold text-[#332219] flex items-center gap-2">
                <Store className="w-5 h-5 text-[#B87333]" />
                <span>Demonstrativo de Resultado (DRE Selumi)</span>
              </h3>
              <span className="text-[11px] text-[#6E5D53] font-medium bg-[#FAF7F2] px-3 py-1 rounded-full border border-[#E8DCCF]">
                {periodFilter === "all" ? "Histórico Total" : periodFilter}
              </span>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              {/* Receitas */}
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-2.5">
                <div className="flex items-center justify-between font-bold text-emerald-900 text-sm sm:text-base">
                  <span>(+) RECEITA BRUTA DE VENDAS</span>
                  <span>{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="pl-3 space-y-1.5 text-xs text-emerald-800">
                  <div className="flex items-center justify-between">
                    <span>• Vendas Registradas (WhatsApp, Presencial, Feiras, Instagram)</span>
                    <span className="font-semibold">{formatCurrency(totalManualSalesRevenue)}</span>
                  </div>
                  {includeSiteOrders && (
                    <div className="flex items-center justify-between">
                      <span>• Pedidos gerados pelo Catálogo Digital</span>
                      <span className="font-semibold">{formatCurrency(totalSiteOrdersRevenue)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Custos Operacionais */}
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-2.5">
                <div className="flex items-center justify-between font-bold text-amber-950 text-sm sm:text-base">
                  <span>(-) CUSTOS DE INSUMOS & PRODUÇÃO</span>
                  <span>{formatCurrency(totalExpenses)}</span>
                </div>
                <div className="pl-3 space-y-1.5 text-xs text-amber-900/80">
                  {Object.entries(expensesByCategory).map(([cat, amt]) => {
                    const catInfo = CATEGORY_LABELS[cat as ExpenseCategory] || { label: cat, icon: "📦" };
                    return (
                      <div key={cat} className="flex items-center justify-between">
                        <span>• {catInfo.icon} {catInfo.label}</span>
                        <span className="font-semibold">{formatCurrency(amt)}</span>
                      </div>
                    );
                  })}
                  {Object.keys(expensesByCategory).length === 0 && (
                    <p className="text-[11px] text-gray-500 italic">Nenhum insumo registrado neste período.</p>
                  )}
                </div>
              </div>

              {/* Lucro Final */}
              <div
                className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-bold ${
                  netProfit >= 0
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                    : "bg-red-600 text-white border-red-700 shadow-sm"
                }`}
              >
                <div>
                  <span className="text-base sm:text-lg">(=) VENDAS MENOS DESPESAS</span>
                  <span className="block text-xs font-normal opacity-90 mt-0.5">
                    Diferença dos lançamentos do período, sem conciliação de caixa.
                  </span>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xl sm:text-2xl">{formatCurrency(netProfit)}</span>
                  <span className="block text-xs font-semibold opacity-90">
                    Margem Líquida: {profitMargin.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico / Distribuição */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8DCCF] shadow-2xs space-y-5">
            <h3 className="font-serif text-lg font-bold text-[#332219] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#B87333]" />
              <span>Investimento por Insumo</span>
            </h3>

            {Object.keys(expensesByCategory).length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center italic">Nenhum custo registrado no período.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(expensesByCategory).map(([cat, amt]) => {
                  const catInfo = CATEGORY_LABELS[cat as ExpenseCategory] || { label: cat, icon: "📦" };
                  const pct = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium text-[#332219]">
                        <span className="truncate max-w-[170px] flex items-center gap-1.5">
                          <span>{catInfo.icon}</span>
                          <span>{catInfo.label}</span>
                        </span>
                        <span className="font-bold">{pct.toFixed(0)}% ({formatCurrency(amt)})</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full bg-[#B87333] rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-4 border-t border-[#F4ECE1] space-y-3">
              <h4 className="text-xs font-bold text-[#332219] uppercase tracking-wider">
                Canais de Venda
              </h4>
              <div className="space-y-2.5">
                {Object.entries(salesByChannel).map(([ch, amt]) => {
                  const chInfo = CHANNEL_LABELS[ch as SaleChannel] || { label: ch, icon: "🏷️" };
                  const pct = totalRevenue > 0 ? (amt / totalRevenue) * 100 : 0;
                  return (
                    <div key={ch} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium text-[#332219]">
                        <span className="flex items-center gap-1.5">
                          <span>{chInfo.icon}</span>
                          <span>{chInfo.label}</span>
                        </span>
                        <span className="font-bold">{pct.toFixed(0)}% ({formatCurrency(amt)})</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
</div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- ABA NOVA: ANÁLISE DE PRODUTOS (ROI, Margem, Custo) --- */}
      {/* ======================================================== */}
      {activeSubTab === "analysis" && (
        <div className="space-y-6 animate-fade-in">
          {/* KPIs de Produto */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs">
              <div className="flex items-center justify-between text-[#B87333] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Produtos Ativos</span>
                <span className="p-2 rounded-2xl bg-[#FAF7F2] text-[#B87333]"><Package className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[#332219]">{products.filter(p => p.available).length}</div>
              <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53]">
                {products.filter(p => p.available && p.costPrice).length} com custo informado
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs">
              <div className="flex items-center justify-between text-[#B87333] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Custo Médio / Vela</span>
                <span className="p-2 rounded-2xl bg-[#FAF7F2] text-[#B87333]"><DollarSign className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[#332219]">{formatCurrency(avgCostPerCandle)}</div>
              <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53]">
                Ponderado por vendas do período
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs">
              <div className="flex items-center justify-between text-emerald-700 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Margem Média Ponderada</span>
                <span className="p-2 rounded-2xl bg-emerald-50 text-emerald-600"><TrendingUp className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-emerald-700">{avgMarginPct.toFixed(1)}%</div>
              <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53]">
                Lucro / Receita dos produtos vendidos
              </div>
            </div>

            <div
              className={`rounded-3xl p-5 border shadow-2xs ${
                breakEvenUnits ? "bg-amber-50/70 border-amber-200" : "bg-gray-50/70 border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53]">Break-even Mensal</span>
                <span className="p-2 rounded-2xl bg-amber-50 text-amber-600"><Target className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-amber-700">
                {breakEvenUnits ? breakEvenUnits : "—"}
              </div>
              <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53]">
                {breakEvenUnits
                  ? `Vendas para cobrir R$ ${fixedMonthlyCosts.toFixed(2)} custos fixos`
                  : "Margem insuficiente ou sem custos fixos"}
              </div>
            </div>
          </div>

          {/* Tabela de Análise por Produto */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCCF] shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE1]">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#332219] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#B87333]" />
                  <span>Análise de Rentabilidade por Produto</span>
                </h3>
                <p className="text-xs text-[#6E5D53]">
                  {productAnalysis.length} produto(s) — Ordenado por lucro total no período
                </p>
              </div>
              <span className="text-[11px] text-[#6E5D53] font-medium bg-[#FAF7F2] px-3 py-1 rounded-full border border-[#E8DCCF]">
                {periodFilter === "all" ? "Histórico Total" : periodFilter}
              </span>
            </div>

            {productAnalysis.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center italic">Nenhum produto cadastrado.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="text-left text-[#6E5D53] border-b border-[#E8DCCF]">
                      <th className="pb-2 font-semibold">Produto</th>
                      <th className="pb-2 font-semibold text-right">Preço</th>
                      <th className="pb-2 font-semibold text-right">Custo</th>
                      <th className="pb-2 font-semibold text-right">Lucro/Un</th>
                      <th className="pb-2 font-semibold text-right">Margem</th>
                      <th className="pb-2 font-semibold text-right">ROI</th>
                      <th className="pb-2 font-semibold text-right">Vendidas</th>
                      <th className="pb-2 font-semibold text-right">Receita</th>
                      <th className="pb-2 font-semibold text-right">Lucro Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productAnalysis.map((item, idx) => (
                      <tr key={item.product.id} className={`border-b border-[#F4ECE1]/50 ${idx % 2 === 0 ? "bg-[#FAF7F2]/30" : ""}`}>
                        <td className="py-3 font-medium text-[#332219]">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-xl bg-[#EADBC8] flex items-center justify-center text-[#B87333] text-[10px] font-bold overflow-hidden">
                              {item.product.name.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <span className="block">{item.product.name}</span>
                              {item.isEstimated && (
                                <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Custo estimado (35%)</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right font-semibold text-[#332219]">{formatCurrency(item.revenue)}</td>
                        <td className="py-3 text-right text-[#6E5D53]">{formatCurrency(item.cost)}</td>
                        <td className="py-3 text-right font-semibold text-emerald-700">{formatCurrency(item.profit)}</td>
                        <td className="py-3 text-right">
                          <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${item.margin >= 50 ? "bg-emerald-100 text-emerald-800" : item.margin >= 30 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>
                            {item.margin.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 text-right font-semibold text-[#B87333]">{item.roi.toFixed(0)}%</td>
                        <td className="py-3 text-right text-[#6E5D53]">{item.totalUnitsSold}</td>
                        <td className="py-3 text-right font-medium text-[#332219]">{formatCurrency(item.totalRevenueProduct)}</td>
                        <td className={`py-3 text-right font-bold ${item.totalProfitProduct >= 0 ? "text-emerald-700" : "text-red-700"}`}>{formatCurrency(item.totalProfitProduct)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Resumo de Custos Fixos & Break-even */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCCF] shadow-2xs">
            <h3 className="font-serif text-lg font-bold text-[#332219] flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-amber-600" />
              <span>Ponto de Equilíbrio (Break-even) & Custos Fixos</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-1">Custos Fixos Mensais</div>
                <div className="text-2xl font-bold text-amber-800">{formatCurrency(fixedMonthlyCosts)}</div>
                <div className="text-[11px] text-amber-700 mt-1">Equipamento + Marketing + Outros (qty=1)</div>
              </div>
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1">Margem Média / Vela</div>
                <div className="text-2xl font-bold text-emerald-800">{formatCurrency(avgMarginPerCandle)}</div>
                <div className="text-[11px] text-emerald-700 mt-1">Lucro unitário médio ponderado</div>
              </div>
              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-1">Velas para Break-even</div>
                <div className="text-2xl font-bold text-blue-800">{breakEvenUnits || "∞"}</div>
                <div className="text-[11px] text-blue-700 mt-1">
                  {breakEvenUnits
                    ? `Venda ${breakEvenUnits} velas/mês para empatar`
                    : "Configure custos fixos e margem positiva"}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- ABA NOVA: CALCULADORA DE PREÇO --- */}
      {/* ======================================================== */}
      {activeSubTab === "calculator" && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DCCF] shadow-2xs">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#F4ECE1]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-[#B87333] text-white"><Calculator className="w-5 h-5" /></span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#332219]">Calculadora de Preço Ideal</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#6E5D53] mt-1">
                  Descubra o preço de venda ideal baseado no seu custo de produção e margem desejada.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Inputs */}
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#B87333]" />
                    <span>Custo Unitário de Produção (R$)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={calculatorForm.costPrice}
                    onChange={(e) => setCalculatorForm({ ...calculatorForm, costPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#E8DCCF] bg-white text-lg font-semibold text-[#332219] focus:border-[#B87333] outline-hidden"
                    placeholder="Ex: 17.50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>Margem de Lucro Desejada (%)</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="10"
                      max="90"
                      step="1"
                      value={calculatorForm.targetMargin}
                      onChange={(e) => setCalculatorForm({ ...calculatorForm, targetMargin: parseInt(e.target.value) })}
                      className="flex-1 h-2 bg-[#E8DCCF] rounded-lg appearance-none cursor-pointer accent-emerald-600"
                    />
                    <span className="w-16 text-right text-lg font-bold text-emerald-700">{calculatorForm.targetMargin}%</span>
                  </div>
                  <div className="mt-2 flex gap-2">
                    {[30, 40, 50, 60, 65, 70].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setCalculatorForm({ ...calculatorForm, targetMargin: m })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          calculatorForm.targetMargin === m
                            ? "bg-emerald-700 text-white shadow-xs"
                            : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
                        }`}
                      >
                        {m}%
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#B87333]" />
                    <span>Arredondamento Comercial</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {calculatorRoundOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setCalculatorForm({ ...calculatorForm, rounding: opt.value })}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          calculatorForm.rounding === opt.value
                            ? "bg-[#332219] text-white shadow-xs"
                            : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
                        }`}
                      >
                        <span>{opt.icon}</span>
                        <span>{opt.label}</span>
                        {calculatorForm.rounding === opt.value && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F4ECE1]">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-2">
                    Comparar com Produtos Existentes
                  </label>
                  <select
                    value={calculatorForm.compareProductId}
                    onChange={(e) => setCalculatorForm({ ...calculatorForm, compareProductId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-sm text-[#332219] focus:border-[#B87333] outline-hidden"
                  >
                    <option value="">— Selecionar produto para comparar —</option>
                    {products.filter((p): p is Product & { costPrice: number } => p.available && p.costPrice !== undefined).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — Custo: {formatCurrency(p.costPrice)} | Preço: {formatCurrency(p.price)} | Margem: {((p.price - p.costPrice) / p.price * 100).toFixed(1)}%
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Result Card */}
              <div className="bg-gradient-to-br from-[#FAF7F2] to-white rounded-3xl p-6 border-2 border-[#B87333]/20 shadow-xl">
                <div className="text-center mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53] block mb-1">PREÇO SUGERIDO</span>
                  <div className="text-4xl sm:text-5xl font-black text-[#B87333]">{formatCurrency(suggestedPrice)}</div>
                  <div className="mt-2 text-sm text-[#6E5D53]">
                    {calculatorForm.rounding !== "none" && suggestedPrice !== rawSuggestedPrice && (
                      <span className="text-amber-600">Arredondado de {formatCurrency(rawSuggestedPrice)}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-3 bg-white rounded-xl border border-[#E8DCCF] flex justify-between">
                    <span className="text-[#6E5D53]">Custo Unitário</span>
                    <span className="font-semibold text-[#332219]">{formatCurrency(calculatorForm.costPrice)}</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DCCF] flex justify-between">
                    <span className="text-[#6E5D53]">Margem Desejada</span>
                    <span className="font-semibold text-emerald-700">{calculatorForm.targetMargin}%</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DCCF] flex justify-between">
                    <span className="text-[#6E5D53]">Lucro Unitário (Bruto)</span>
                    <span className="font-semibold text-emerald-700">{formatCurrency(rawSuggestedPrice - calculatorForm.costPrice)}</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E8DCCF] flex justify-between">
                    <span className="text-[#6E5D53]">ROI</span>
                    <span className="font-semibold text-[#B87333]">{roi.toFixed(0)}%</span>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex justify-between">
                    <span className="text-emerald-900 font-medium">Preço Final (arredondado)</span>
                    <span className="font-bold text-emerald-800">{formatCurrency(suggestedPrice)}</span>
                  </div>
                </div>

                {calculatorForm.compareProductId && selectedProduct && (
                  <div className="mt-6 pt-4 border-t border-[#E8DCCF]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6E5D53] block mb-3">Comparação com Produto Selecionado</span>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-white rounded-xl border border-[#E8DCCF]">
                        <div className="text-[#6E5D53] mb-1">Seu Produto Atual</div>
                        <div className="font-semibold text-[#332219]">{formatCurrency(selectedProduct.price)}</div>
                        <div className="text-[10px] text-[#6E5D53]">Margem: {selectedProduct.costPrice ? ((selectedProduct.price - selectedProduct.costPrice) / selectedProduct.price * 100).toFixed(1) : "—"}%</div>
                      </div>
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                        <div className="text-emerald-900 mb-1">Preço Sugerido</div>
                        <div className="font-semibold text-emerald-800">{formatCurrency(suggestedPrice)}</div>
                        <div className="text-[10px] text-emerald-700">Margem: {calculatorForm.targetMargin}%</div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E8DCCF]">
                        <div className="text-[#6E5D53] mb-1">Diferença</div>
                        <div className={`font-semibold ${suggestedPrice > selectedProduct.price ? "text-emerald-700" : "text-red-700"}`}>
                          {suggestedPrice > selectedProduct.price ? "+" : ""}{formatCurrency(suggestedPrice - selectedProduct.price)}
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E8DCCF]">
                        <div className="text-[#6E5D53] mb-1">Vantagem/Desvantagem</div>
                        <div className="text-[10px] text-[#6E5D53]">
                          {suggestedPrice > selectedProduct.price
                            ? "Preço maior — mais lucro, pode reduzir competitividade"
                            : "Preço menor — mais competitivo, reduz margem"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dicas Rápidas */}
          <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs">
            <h4 className="font-serif text-lg font-bold text-[#332219] flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[#B87333]" />
              <span>Dicas para Precificação na Selumi</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                <div className="font-semibold text-emerald-900 mb-1 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Margem Mínima</div>
                <div className="text-emerald-800">Mantenha ≥ 50% para cobrir imprevistos, comissão de marketplace e sazonalidade.</div>
              </div>
              <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100">
                <div className="font-semibold text-amber-900 mb-1 flex items-center gap-1"><Target className="w-3.5 h-3.5" /> ROI Alvo</div>
                <div className="text-amber-800">Busque ROI ≥ 100% (dobrar o investimento). Abaixo disso, o caixa aperta.</div>
              </div>
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                <div className="font-semibold text-blue-900 mb-1 flex items-center gap-1"><Calculator className="w-3.5 h-3.5" /> Psicológico</div>
                <div className="text-blue-800">Preços terminados em 90 ou 99 vendem melhor (ex: R$ 89,90 vs R$ 90,00).</div>
              </div>
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <div className="font-semibold text-purple-900 mb-1 flex items-center gap-1"><Package className="w-3.5 h-3.5" /> Kit/Bundle</div>
                <div className="text-purple-800">Crie combos (3 velas + caixa) para aumentar ticket médio e escoar estoque.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- ABA 2: VENDAS REALIZADAS (HISTÓRICO + FORM INTEGRADO) --- */}
      {/* ======================================================== */}
      {activeSubTab === "sales" && (
        <div className="space-y-6">
          {/* PAINEL DE FORMULÁRIO DE VENDA (INTEGRADO DIRETAMENTE NA PÁGINA) */}
          {isSaleFormOpen && (
            <div
              ref={saleFormRef}
              className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-500/40 shadow-xl animate-fade-in"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#F4ECE1] mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <ShoppingBag className="w-5 h-5" />
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#332219]">
                      {editingSale ? "Editar Venda Realizada" : "Registrar Nova Venda de Velas"}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6E5D53] mt-1">
                    Insira as informações da venda realizada. O valor total é calculado instantaneamente.
                  </p>
                </div>

                <button
                  onClick={() => setIsSaleFormOpen(false)}
                  className="p-2 rounded-2xl bg-[#FAF7F2] text-[#6E5D53] hover:text-[#332219] hover:bg-[#F4ECE1] transition-all cursor-pointer flex items-center gap-1 text-xs font-semibold"
                  title="Fechar formulário"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Cancelar</span>
                </button>
              </div>

              <form onSubmit={handleSaveSale} className="space-y-6">
                {/* 1. Seleção do Produto e Aroma */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                      1. Modelo da Vela <span className="text-[#B87333]">*</span>
                    </label>
                    <select
                      value={saleForm.productId}
                      onChange={(e) => handleSelectProductChange(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border-2 border-[#E8DCCF] bg-[#FAF7F2]/60 focus:border-emerald-600 outline-hidden font-medium text-xs sm:text-sm cursor-pointer shadow-2xs"
                    >
                      <option value="">Escolher do Catálogo Selumi...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatCurrency(p.price)}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      required
                      value={saleForm.productName}
                      onChange={(e) => setSaleForm({ ...saleForm, productName: e.target.value })}
                      placeholder="Ou digite o nome personalizado (ex: Kit Presente 3 Velas, Lembrancinha...)"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs text-[#332219] focus:border-emerald-600 outline-hidden"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                      2. Aroma / Essência Utilizada
                    </label>
                    <select
                      value={saleForm.scentName}
                      onChange={(e) => setSaleForm({ ...saleForm, scentName: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl border-2 border-[#E8DCCF] bg-[#FAF7F2]/60 focus:border-emerald-600 outline-hidden font-medium text-xs sm:text-sm cursor-pointer shadow-2xs"
                    >
                      <option value="">Nenhum / Não especificado</option>
                      {scents.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#6E5D53]">
                      Dica: Você pode selecionar uma das 14 essências oficiais da Selumi.
                    </p>
                  </div>
                </div>

                {/* 2. Quantidade, Valor Unitário e Total Destacado */}
                <div className="bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-[#E8DCCF] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Quantidade
                    </label>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          const cur = Math.max(1, (parseInt(saleForm.quantity) || 1) - 1);
                          handleSaleQuantityChange(String(cur));
                        }}
                        className="w-10 h-11 bg-white border border-[#E8DCCF] rounded-l-xl font-bold text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center justify-center"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        required
                        value={saleForm.quantity}
                        onChange={(e) => handleSaleQuantityChange(e.target.value)}
                        className="w-full h-11 text-center font-bold text-base bg-white border-y border-[#E8DCCF] text-[#332219] outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const cur = (parseInt(saleForm.quantity) || 1) + 1;
                          handleSaleQuantityChange(String(cur));
                        }}
                        className="w-10 h-11 bg-white border border-[#E8DCCF] rounded-r-xl font-bold text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Preço Unitário (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={saleForm.unitPrice}
                      onChange={(e) => handleSaleUnitPriceChange(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl border border-[#E8DCCF] bg-white font-semibold text-sm outline-hidden focus:border-emerald-600"
                    />
                  </div>

                  <div className="bg-emerald-600 text-white p-3.5 rounded-2xl text-center shadow-xs">
                    <span className="block text-[11px] font-medium uppercase tracking-wider opacity-90">
                      Total da Venda
                    </span>
                    <span className="text-xl sm:text-2xl font-black">
                      {formatCurrency(parseFloat(saleForm.totalAmount.replace(",", ".")) || 0)}
                    </span>
                  </div>
                </div>

                {/* 3. Canal de Venda (Botoes tipo Chips de toque fácil) */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                    3. Onde foi feita a venda? (Canal)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(CHANNEL_LABELS) as SaleChannel[])
                      .filter((ch) => ch !== "site")
                      .map((ch) => {
                        const isSelected = saleForm.channel === ch;
                        const chInfo = CHANNEL_LABELS[ch];
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setSaleForm({ ...saleForm, channel: ch })}
                            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                              isSelected
                                ? "bg-emerald-700 text-white border-emerald-800 shadow-xs scale-102"
                                : "bg-white text-[#543D32] border-[#E8DCCF] hover:bg-[#FAF7F2]"
                            }`}
                          >
                            <span>{chInfo.icon}</span>
                            <span>{chInfo.label}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 ml-1" />}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* 4. Forma de Pagamento */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                    4. Como o cliente pagou?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const isSelected = saleForm.paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSaleForm({ ...saleForm, paymentMethod: opt.id })}
                          className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                            isSelected
                              ? "bg-[#332219] text-white border-[#332219] shadow-xs scale-102"
                              : "bg-white text-[#543D32] border-[#E8DCCF] hover:bg-[#FAF7F2]"
                          }`}
                        >
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 ml-1 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Dados do Cliente e Data */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Data da Venda
                    </label>
                    <input
                      type="date"
                      required
                      value={saleForm.date}
                      onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Nome do Cliente (Opcional)
                    </label>
                    <input
                      type="text"
                      value={saleForm.customerName}
                      onChange={(e) => setSaleForm({ ...saleForm, customerName: e.target.value })}
                      placeholder="Ex: Carla Mendes"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      WhatsApp / Telefone (Opcional)
                    </label>
                    <input
                      type="text"
                      value={saleForm.customerPhone}
                      onChange={(e) => setSaleForm({ ...saleForm, customerPhone: e.target.value })}
                      placeholder="Ex: (47) 99999-9999"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden"
                    />
                  </div>
                </div>

                {/* 6. Observações */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                    Observações / Detalhes (Opcional)
                  </label>
                  <input
                    type="text"
                    value={saleForm.notes}
                    onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })}
                    placeholder="Ex: Cliente pediu embalagem de presente, entregue no ateliê..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden"
                  />
                </div>

                {/* Botões de Ação */}
                <div className="pt-4 border-t border-[#F4ECE1] flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsSaleFormOpen(false)}
                    className="px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-[#6E5D53] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{editingSale ? "Salvar Alterações da Venda" : "Confirmar e Registrar Venda"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TABELA DE VENDAS */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCCF] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE1]">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#332219]">
                  Histórico de Vendas Realizadas
                </h3>
                <p className="text-xs text-[#6E5D53]">
                  {filteredManualSales.length} venda(s) manual(is) somando {formatCurrency(totalManualSalesRevenue)}
                </p>
              </div>

              {!isSaleFormOpen && (
                <button
                  onClick={handleOpenNewSale}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Registrar Nova Venda</span>
                </button>
              )}
            </div>

            {filteredManualSales.length === 0 ? (
              <div className="text-center py-12 text-[#6E5D53] space-y-2">
                <ShoppingBag className="w-12 h-12 mx-auto text-emerald-600/40" />
                <p className="text-sm font-semibold text-[#332219]">Nenhuma venda registrada no período selecionado.</p>
                <p className="text-xs text-[#9C8A7E]">
                  Clique no botão acima para cadastrar vendas feitas pelo WhatsApp, no ateliê ou em feiras.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DCCF] text-[#6E5D53] uppercase tracking-wider font-semibold">
                      <th className="py-3 px-3">Data</th>
                      <th className="py-3 px-3">Vela & Aroma</th>
                      <th className="py-3 px-3">Qtd</th>
                      <th className="py-3 px-3">Canal</th>
                      <th className="py-3 px-3">Cliente</th>
                      <th className="py-3 px-3">Pagamento</th>
                      <th className="py-3 px-3">Total</th>
                      <th className="py-3 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECE1]">
                    {filteredManualSales.map((sale) => {
                      const chInfo = CHANNEL_LABELS[sale.channel] || { label: sale.channel, color: "bg-gray-100 text-gray-800", icon: "🏷️" };
                      return (
                        <tr key={sale.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                          <td className="py-3.5 px-3 whitespace-nowrap text-[#543D32] font-medium">
                            {sale.date ? sale.date.split("-").reverse().join("/") : "-"}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-bold text-[#332219] block text-xs sm:text-sm">
                              {sale.productName}
                            </span>
                            {sale.scentName && (
                              <span className="text-[11px] text-[#B87333] font-medium block">
                                Aroma: {sale.scentName}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-[#332219]">
                            {sale.quantity}x
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 w-fit ${chInfo.color}`}>
                              <span>{chInfo.icon}</span>
                              <span>{chInfo.label}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-medium text-[#332219] block truncate max-w-[140px]">
                              {sale.customerName || "Venda Avulsa"}
                            </span>
                            {sale.customerPhone && (
                              <span className="text-[10px] text-gray-500 block">
                                {sale.customerPhone}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap uppercase font-semibold text-[10px] text-gray-600">
                            {sale.paymentMethod}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap font-bold text-sm text-emerald-700">
                            {formatCurrency(sale.totalAmount)}
                          </td>
                          <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1">
                            <button
                              disabled={!!sale.plan}
                              hidden={!!sale.plan}
                              onClick={() => handleEditSale(sale)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                              title="Editar venda"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              hidden={!!sale.plan}
                              disabled={!archiveReady}
                              onClick={async () => {
                                if (window.confirm(`Mover a venda de "${sale.productName}" para a lixeira?`)) {
                                  await deleteManualSale(sale.id).catch(() => alert("Exclusão não confirmada."));
                                }
                              }}
                              className="min-w-11 min-h-11 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-40 [&>svg]:mx-auto"
                              title="Excluir venda"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- ABA 3: COMPRAS DE INSUMOS (HISTÓRICO + FORM INTEGRADO) */}
      {/* ======================================================== */}
      {activeSubTab === "expenses" && (
        <div className="space-y-6">
          {/* PAINEL DE FORMULÁRIO DE INSUMO (INTEGRADO DIRETAMENTE NA PÁGINA) */}
          {isExpenseFormOpen && (
            <div
              ref={expenseFormRef}
              className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#B87333]/40 shadow-xl animate-fade-in"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#F4ECE1] mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-amber-100 text-[#B87333]">
                      <Package className="w-5 h-5" />
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#332219]">
                      {editingExpense ? "Editar Compra de Insumo" : "Nova Compra de Insumo / Matéria-Prima"}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6E5D53] mt-1">
                    Cadastre compras de ceras, essências, frascos e embalagens para manter seu custo de produção preciso.
                  </p>
                </div>

                <button
                  onClick={() => setIsExpenseFormOpen(false)}
                  className="p-2 rounded-2xl bg-[#FAF7F2] text-[#6E5D53] hover:text-[#332219] hover:bg-[#F4ECE1] transition-all cursor-pointer flex items-center gap-1 text-xs font-semibold"
                  title="Fechar formulário"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Cancelar</span>
                </button>
              </div>

              <form onSubmit={handleSaveExpense} className="space-y-6">
                {/* 1. Categoria do Insumo (Chips clicáveis com ícones) */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                    1. Qual o tipo de insumo? <span className="text-[#B87333]">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(Object.keys(CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => {
                      const isSelected = expenseForm.category === cat;
                      const catInfo = CATEGORY_LABELS[cat];
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setExpenseForm({ ...expenseForm, category: cat })}
                          className={`p-3 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer border text-left ${
                            isSelected
                              ? "bg-[#B87333] text-white border-[#9E5F28] shadow-xs scale-102"
                              : "bg-white text-[#543D32] border-[#E8DCCF] hover:bg-[#FAF7F2]"
                          }`}
                        >
                          <span className="text-base">{catInfo.icon}</span>
                          <span className="truncate">{catInfo.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 ml-auto" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Descrição do Insumo + Sugestões Rápidas */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219]">
                    2. Descrição do que foi comprado <span className="text-[#B87333]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    placeholder="Ex: Cera de Coco T-02 5kg, Potes de Vidro 180ml, Essência Peter Paiva..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden text-xs sm:text-sm"
                  />

                  {/* Atalhos de preenchimento rápido com 1 clique */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-[#6E5D53] font-medium mr-1">Sugestões rápidas:</span>
                    {QUICK_EXPENSE_SUGGESTIONS.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setExpenseForm((prev) => ({
                            ...prev,
                            description: sug.desc,
                            category: sug.cat,
                            unit: sug.unit,
                            quantity: sug.qty,
                          }))
                        }
                        className="text-[10px] bg-white border border-[#E8DCCF] text-[#543D32] hover:bg-[#FAF7F2] hover:border-[#B87333] px-2 py-1 rounded-lg transition-all cursor-pointer"
                      >
                        + {sug.desc.split("(")[0].trim()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Valores, Quantidade e Unidade */}
                <div className="bg-[#FAF7F2] p-4 sm:p-5 rounded-2xl border border-[#E8DCCF] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Valor Total Pago (R$) <span className="text-[#B87333]">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      placeholder="Ex: 165.00"
                      className="w-full h-11 px-4 rounded-xl border-2 border-[#B87333] bg-white font-bold text-base text-[#332219] outline-hidden shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Quantidade
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={expenseForm.quantity}
                      onChange={(e) => setExpenseForm({ ...expenseForm, quantity: e.target.value })}
                      placeholder="Ex: 5"
                      className="w-full h-11 px-4 rounded-xl border border-[#E8DCCF] bg-white font-semibold text-sm outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Unidade de Medida
                    </label>
                    <input
                      type="text"
                      value={expenseForm.unit}
                      onChange={(e) => setExpenseForm({ ...expenseForm, unit: e.target.value })}
                      placeholder="kg, unidades, ml, pct..."
                      className="w-full h-11 px-4 rounded-xl border border-[#E8DCCF] bg-white text-sm outline-hidden"
                    />
                  </div>
                </div>

                {/* 4. Fornecedor, Data e Observações */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Data da Compra
                    </label>
                    <input
                      type="date"
                      required
                      value={expenseForm.date}
                      onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                      Fornecedor / Onde Comprou
                    </label>
                    <input
                      type="text"
                      value={expenseForm.supplier}
                      onChange={(e) => setExpenseForm({ ...expenseForm, supplier: e.target.value })}
                      placeholder="Ex: Peter Paiva, Mercado Livre, Vidraria..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#332219] mb-1">
                    Observações Adicionais (Opcional)
                  </label>
                  <input
                    type="text"
                    value={expenseForm.notes}
                    onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                    placeholder="Ex: Frete incluso, suficiente para 20 velas de 180ml..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-white text-xs sm:text-sm text-[#332219] outline-hidden"
                  />
                </div>

                {/* Botões de Ação */}
                <div className="pt-4 border-t border-[#F4ECE1] flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsExpenseFormOpen(false)}
                    className="px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-[#6E5D53] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{editingExpense ? "Salvar Alterações da Compra" : "Confirmar e Salvar Insumo"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TABELA DE COMPRAS DE INSUMOS */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DCCF] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE1]">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#332219]">
                  Compras de Insumos & Matérias-Primas
                </h3>
                <p className="text-xs text-[#6E5D53]">
                  {filteredExpenses.length} compra(s) somando {formatCurrency(totalExpenses)}
                </p>
              </div>

              {!isExpenseFormOpen && (
                <button
                  onClick={handleOpenNewExpense}
                  className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Comprar Novo Insumo</span>
                </button>
              )}
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="text-center py-12 text-[#6E5D53] space-y-2">
                <Package className="w-12 h-12 mx-auto text-amber-600/40" />
                <p className="text-sm font-semibold text-[#332219]">Nenhum insumo registrado no período selecionado.</p>
                <p className="text-xs text-[#9C8A7E]">
                  Clique no botão acima para registrar compras de ceras, essências, vidros e embalagens.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DCCF] text-[#6E5D53] uppercase tracking-wider font-semibold">
                      <th className="py-3 px-3">Data</th>
                      <th className="py-3 px-3">Insumo / Matéria-Prima</th>
                      <th className="py-3 px-3">Categoria</th>
                      <th className="py-3 px-3">Qtd / Volume</th>
                      <th className="py-3 px-3">Fornecedor</th>
                      <th className="py-3 px-3">Valor Pago</th>
                      <th className="py-3 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECE1]">
                    {filteredExpenses.map((exp) => {
                      const catInfo = CATEGORY_LABELS[exp.category] || { label: exp.category, color: "bg-gray-100 text-gray-800", icon: "📦" };
                      return (
                        <tr key={exp.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                          <td className="py-3.5 px-3 whitespace-nowrap text-[#543D32] font-medium">
                            {exp.date ? exp.date.split("-").reverse().join("/") : "-"}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-bold text-[#332219] block text-xs sm:text-sm">
                              {exp.description}
                            </span>
                            {exp.notes && (
                              <span className="text-[11px] text-gray-500 italic block">
                                Obs: {exp.notes}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 w-fit ${catInfo.color}`}>
                              <span>{catInfo.icon}</span>
                              <span>{catInfo.label}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap text-[#543D32] font-semibold">
                            {exp.quantity} {exp.unit || "un"}
                          </td>
                          <td className="py-3.5 px-3 text-[#6E5D53]">
                            {exp.supplier || "-"}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap font-bold text-sm text-[#9E5F28]">
                            {formatCurrency(exp.amount)}
                          </td>
                          <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1">
                            <button
                              onClick={() => handleEditExpense(exp)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-[#B87333] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                              title="Editar despesa"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Mover a compra de "${exp.description}" para a lixeira?`)) {
                                  await deleteExpense(exp.id).catch(() => alert("Exclusão não confirmada."));
                                }
                              }}
                              className="min-w-11 min-h-11 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-40 [&>svg]:mx-auto"
                              disabled={!archiveReady}
                              title="Excluir compra"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};