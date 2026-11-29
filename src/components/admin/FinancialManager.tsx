"use client";

import React, { useState, useMemo } from "react";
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
} from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { FinancialExpense, FinancialSale, ExpenseCategory, SaleChannel } from "@/types";

const CATEGORY_LABELS: Record<ExpenseCategory, { label: string; color: string }> = {
  cera: { label: "Cera / Cera Vegetal", color: "bg-amber-100 text-amber-800 border-amber-200" },
  essencia: { label: "Essência / Fragrância", color: "bg-purple-100 text-purple-800 border-purple-200" },
  recipiente: { label: "Potes / Vidros / Formas", color: "bg-blue-100 text-blue-800 border-blue-200" },
  pavio: { label: "Pavios & Ilhoses", color: "bg-orange-100 text-orange-800 border-orange-200" },
  embalagem: { label: "Embalagens & Etiquetas", color: "bg-pink-100 text-pink-800 border-pink-200" },
  equipamento: { label: "Equipamentos / Utensílios", color: "bg-teal-100 text-teal-800 border-teal-200" },
  marketing: { label: "Marketing & Divulgação", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  outros: { label: "Outros Insumos / Custos", color: "bg-gray-100 text-gray-800 border-gray-200" },
};

const CHANNEL_LABELS: Record<SaleChannel, { label: string; color: string }> = {
  whatsapp: { label: "WhatsApp Direto", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  presencial: { label: "Presencial / Ateliê", color: "bg-amber-100 text-amber-800 border-amber-200" },
  feira: { label: "Feira / Bazar", color: "bg-purple-100 text-purple-800 border-purple-200" },
  instagram: { label: "Instagram Direct", color: "bg-pink-100 text-pink-800 border-pink-200" },
  encomenda: { label: "Encomenda / Corporativo", color: "bg-blue-100 text-blue-800 border-blue-200" },
  site: { label: "Catálogo Digital", color: "bg-stone-100 text-stone-800 border-stone-200" },
  outro: { label: "Outro Canal", color: "bg-gray-100 text-gray-800 border-gray-200" },
};

export const FinancialManager: React.FC = () => {
  const {
    expenses,
    manualSales,
    orders,
    products,
    scents,
    addExpense,
    updateExpense,
    deleteExpense,
    addManualSale,
    updateManualSale,
    deleteManualSale,
  } = useCatalog();

  // Tab interna: Resumo/DRE, Vendas ou Despesas
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "sales" | "expenses">("overview");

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

  // Modais de Criação e Edição
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FinancialExpense | null>(null);

  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<FinancialSale | null>(null);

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

  // Filtragem de Dados por Período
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

  const filteredManualSales = useMemo(() => {
    return manualSales.filter((s) => {
      const matchPeriod =
        periodFilter === "all" ||
        (periodFilter === "current_month" && s.date?.startsWith(currentMonthStr)) ||
        s.date?.startsWith(periodFilter);

      const matchSearch =
        !searchTerm ||
        s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.customerName && s.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.scentName && s.scentName.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchPeriod && matchSearch;
    });
  }, [manualSales, periodFilter, currentMonthStr, searchTerm]);

  // Pedidos do site dentro do período
  const filteredSiteOrders = useMemo(() => {
    return orders.filter((o) => {
      const orderDate = o.createdAt?.slice(0, 10);
      const matchPeriod =
        periodFilter === "all" ||
        (periodFilter === "current_month" && orderDate?.startsWith(currentMonthStr)) ||
        orderDate?.startsWith(periodFilter);

      return matchPeriod;
    });
  }, [orders, periodFilter, currentMonthStr]);

  // Cálculos de Totais
  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [filteredExpenses]);

  const totalManualSalesRevenue = useMemo(() => {
    return filteredManualSales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
  }, [filteredManualSales]);

  const totalSiteOrdersRevenue = useMemo(() => {
    if (!includeSiteOrders) return 0;
    return filteredSiteOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  }, [filteredSiteOrders, includeSiteOrders]);

  const totalRevenue = totalManualSalesRevenue + totalSiteOrdersRevenue;
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const totalCandlesSoldManual = useMemo(() => {
    return filteredManualSales.reduce((sum, s) => sum + Number(s.quantity || 1), 0);
  }, [filteredManualSales]);

  const totalCandlesSoldSite = useMemo(() => {
    if (!includeSiteOrders) return 0;
    return filteredSiteOrders.reduce(
      (sum, o) => sum + o.items.reduce((acc, it) => acc + it.quantity, 0),
      0
    );
  }, [filteredSiteOrders, includeSiteOrders]);

  const totalCandlesSold = totalCandlesSoldManual + totalCandlesSoldSite;

  // Gastos por categoria
  const expensesByCategory = useMemo(() => {
    const acc: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
    });
    return acc;
  }, [filteredExpenses]);

  // Vendas por canal
  const salesByChannel = useMemo(() => {
    const acc: Record<string, number> = {};
    filteredManualSales.forEach((s) => {
      acc[s.channel] = (acc[s.channel] || 0) + Number(s.totalAmount || 0);
    });
    if (includeSiteOrders && totalSiteOrdersRevenue > 0) {
      acc["site"] = (acc["site"] || 0) + totalSiteOrdersRevenue;
    }
    return acc;
  }, [filteredManualSales, totalSiteOrdersRevenue, includeSiteOrders]);

  // Handlers para Despesa
  const handleOpenNewExpense = () => {
    setEditingExpense(null);
    setExpenseForm({
      description: "",
      category: "cera",
      amount: "",
      quantity: "1",
      unit: "unidades",
      date: new Date().toISOString().slice(0, 10),
      supplier: "",
      notes: "",
    });
    setIsExpenseModalOpen(true);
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
    setIsExpenseModalOpen(true);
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

    if (editingExpense) {
      await updateExpense({ ...editingExpense, ...data });
    } else {
      await addExpense(data);
    }
    setIsExpenseModalOpen(false);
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
    setIsSaleModalOpen(true);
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
    setIsSaleModalOpen(true);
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
        totalAmount: String(prod.price * q),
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

    if (editingSale) {
      await updateManualSale({ ...editingSale, ...data });
    } else {
      await addManualSale(data);
    }
    setIsSaleModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header com Filtros de Período e Botões de Ação */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8DCCF] shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EADBC8]/50 border border-[#E8DCCF] text-[11px] font-bold uppercase tracking-wider text-[#9E5F28] mb-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#B87333]" />
              <span>Gestão Financeira & DRE</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#332219]">
              Fluxo de Caixa & Lucratividade
            </h2>
            <p className="text-xs text-[#6E5D53] mt-0.5 max-w-xl">
              Registre compras de insumos (cera, essências, potes) e vendas externas (WhatsApp, feirinhas, presenciais)
              para acompanhar com precisão se a Selumi está lucrando.
            </p>
          </div>

          {/* Botões de Ação Rápida */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleOpenNewExpense}
              className="bg-amber-50 hover:bg-amber-100 text-[#9E5F28] border border-amber-300 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4 text-amber-700" />
              <span>+ Comprar Insumo</span>
            </button>

            <button
              onClick={handleOpenNewSale}
              className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs hover:shadow-md active:scale-98"
            >
              <Plus className="w-4 h-4" />
              <span>+ Registrar Venda</span>
            </button>
          </div>
        </div>

        {/* Barra de Filtros de Período */}
        <div className="pt-4 border-t border-[#F4ECE1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6E5D53] flex items-center gap-1.5 mr-1">
              <Calendar className="w-3.5 h-3.5 text-[#B87333]" />
              <span>Período:</span>
            </span>

            <button
              onClick={() => setPeriodFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                periodFilter === "all"
                  ? "bg-[#332219] text-white shadow-2xs"
                  : "bg-[#FAF7F2] text-[#6E5D53] hover:bg-[#F4ECE1] border border-[#E8DCCF]/60"
              }`}
            >
              Todo o Histórico
            </button>

            <button
              onClick={() => setPeriodFilter("current_month")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                periodFilter === "current_month"
                  ? "bg-[#332219] text-white shadow-2xs"
                  : "bg-[#FAF7F2] text-[#6E5D53] hover:bg-[#F4ECE1] border border-[#E8DCCF]/60"
              }`}
            >
              Mês Vigente
            </button>

            {availableMonths.length > 0 && (
              <select
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF7F2] text-[#332219] border border-[#E8DCCF] outline-hidden cursor-pointer"
              >
                <option value="all">Escolher Mês Específico...</option>
                {availableMonths.map((m) => {
                  const [year, month] = m.split("-");
                  const monthNames = [
                    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
                    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
                  ];
                  const label = `${monthNames[parseInt(month, 10) - 1]} / ${year}`;
                  return (
                    <option key={m} value={m}>
                      {label}
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          {/* Toggle de Pedidos do Site */}
          <label className="flex items-center gap-2 text-xs font-semibold text-[#543D32] cursor-pointer select-none bg-[#FAF7F2] px-3 py-1.5 rounded-xl border border-[#E8DCCF]/70">
            <input
              type="checkbox"
              checked={includeSiteOrders}
              onChange={(e) => setIncludeSiteOrders(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-[#B87333] focus:ring-[#B87333]"
            />
            <span>Contabilizar pedidos do site</span>
          </label>
        </div>
      </div>

      {/* CARDS DE INDICADORES (KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Faturamento Bruto */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D53]">
                Faturamento Total
              </span>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[#332219]">
              {formatCurrency(totalRevenue)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>{totalCandlesSold} velas vendidas</span>
            <span className="text-emerald-700 font-semibold">{filteredManualSales.length + (includeSiteOrders ? filteredSiteOrders.length : 0)} vendas</span>
          </div>
        </div>

        {/* Card 2: Total de Custos / Insumos */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D53]">
                Insumos & Despesas
              </span>
              <div className="w-8 h-8 rounded-full bg-amber-100 text-[#9E5F28] flex items-center justify-center">
                <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[#9E5F28]">
              {formatCurrency(totalExpenses)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>{filteredExpenses.length} compras de insumos</span>
            <span className="text-amber-800 font-semibold">Cera, Essências, etc.</span>
          </div>
        </div>

        {/* Card 3: Lucro Líquido Real */}
        <div
          className={`rounded-3xl p-5 border shadow-2xs flex flex-col justify-between ${
            netProfit >= 0
              ? "bg-gradient-to-br from-white via-white to-emerald-50/50 border-emerald-300"
              : "bg-gradient-to-br from-white via-white to-red-50/50 border-red-300"
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D53]">
                Lucro Líquido
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  netProfit >= 0
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "bg-red-600 text-white shadow-2xs"
                }`}
              >
                {netProfit >= 0 ? "Lucro no Azul" : "Déficit / Investimento"}
              </span>
            </div>
            <div
              className={`font-serif text-2xl sm:text-3xl font-bold ${
                netProfit >= 0 ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {formatCurrency(netProfit)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>Receita - Custos</span>
            <span
              className={`font-bold ${netProfit >= 0 ? "text-emerald-700" : "text-red-700"}`}
            >
              {profitMargin.toFixed(1)}% de margem
            </span>
          </div>
        </div>

        {/* Card 4: Ticket Médio & Métricas */}
        <div className="bg-white rounded-3xl p-5 border border-[#E8DCCF] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D53]">
                Ticket Médio
              </span>
              <div className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#B87333] flex items-center justify-center border border-[#E8DCCF]">
                <Flame className="w-4 h-4 fill-[#B87333]" />
              </div>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[#332219]">
              {totalCandlesSold > 0
                ? formatCurrency(totalRevenue / totalCandlesSold)
                : formatCurrency(0)}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-[#F4ECE1] text-[11px] text-[#6E5D53] flex items-center justify-between">
            <span>Valor médio por vela</span>
            <span className="text-[#B87333] font-semibold">{totalCandlesSold} unidades</span>
          </div>
        </div>
      </div>

      {/* Sub-navegação interna (Resumo DRE / Vendas / Insumos) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DCCF] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab("overview")}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "overview"
                ? "bg-[#332219] text-white shadow-2xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Visão DRE & Balanço</span>
          </button>

          <button
            onClick={() => setActiveSubTab("sales")}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "sales"
                ? "bg-[#332219] text-white shadow-2xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
            <span>Vendas Realizadas ({filteredManualSales.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("expenses")}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "expenses"
                ? "bg-[#332219] text-white shadow-2xs"
                : "bg-white text-[#6E5D53] border border-[#E8DCCF] hover:bg-[#FAF7F2]"
            }`}
          >
            <Package className="w-4 h-4 text-amber-600" />
            <span>Compras de Insumos ({filteredExpenses.length})</span>
          </button>
        </div>

        {/* Busca por texto */}
        {(activeSubTab === "sales" || activeSubTab === "expenses") && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={activeSubTab === "sales" ? "Buscar por vela, cliente..." : "Buscar insumo, fornecedor..."}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8DCCF] bg-white text-[#332219] focus:border-[#B87333] outline-hidden w-56 sm:w-64"
            />
          </div>
        )}
      </div>

      {/* --- ABA 1: VISÃO DRE & BALANÇO --- */}
      {activeSubTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Demonstrativo DRE Simplificado */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#E8DCCF] shadow-2xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4ECE1]">
              <h3 className="font-serif text-xl font-bold text-[#332219] flex items-center gap-2">
                <Store className="w-5 h-5 text-[#B87333]" />
                <span>Demonstrativo de Resultado (DRE Selumi)</span>
              </h3>
              <span className="text-[11px] text-[#6E5D53] font-medium">
                {periodFilter === "all" ? "Histórico Total" : periodFilter}
              </span>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              {/* Receitas */}
              <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-2">
                <div className="flex items-center justify-between font-bold text-emerald-900">
                  <span>(+) RECEITA BRUTA DE VENDAS</span>
                  <span>{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="pl-3 space-y-1 text-xs text-emerald-800/80">
                  <div className="flex items-center justify-between">
                    <span>• Vendas Externas (WhatsApp, Presencial, Feiras)</span>
                    <span>{formatCurrency(totalManualSalesRevenue)}</span>
                  </div>
                  {includeSiteOrders && (
                    <div className="flex items-center justify-between">
                      <span>• Pedidos do Catálogo Digital (Site)</span>
                      <span>{formatCurrency(totalSiteOrdersRevenue)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Custos Operacionais */}
              <div className="p-3.5 bg-amber-50/40 rounded-2xl border border-amber-100 space-y-2">
                <div className="flex items-center justify-between font-bold text-amber-950">
                  <span>(-) CUSTOS DE INSUMOS & PRODUÇÃO</span>
                  <span>{formatCurrency(totalExpenses)}</span>
                </div>
                <div className="pl-3 space-y-1 text-xs text-amber-900/80">
                  {Object.entries(expensesByCategory).map(([cat, amt]) => {
                    const catInfo = CATEGORY_LABELS[cat as ExpenseCategory] || { label: cat };
                    return (
                      <div key={cat} className="flex items-center justify-between">
                        <span>• {catInfo.label}</span>
                        <span>{formatCurrency(amt)}</span>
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
                className={`p-4 rounded-2xl border flex items-center justify-between font-bold text-base sm:text-lg ${
                  netProfit >= 0
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                    : "bg-red-600 text-white border-red-700 shadow-xs"
                }`}
              >
                <div>
                  <span>(=) RESULTADO LÍQUIDO</span>
                  <span className="block text-[11px] font-normal opacity-90">
                    {netProfit >= 0 ? "Lucro livre no bolso" : "Necessidade de investimento / estoque"}
                  </span>
                </div>
                <div className="text-right">
                  <span>{formatCurrency(netProfit)}</span>
                  <span className="block text-xs font-semibold opacity-90">
                    Margem: {profitMargin.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico de Barras / Distribuição */}
          <div className="bg-white rounded-3xl p-6 border border-[#E8DCCF] shadow-2xs space-y-5">
            <h3 className="font-serif text-lg font-bold text-[#332219] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#B87333]" />
              <span>Onde o dinheiro foi investido?</span>
            </h3>

            {totalExpenses === 0 ? (
              <p className="text-xs text-[#6E5D53] italic">Nenhuma compra de insumo registrada ainda.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(expensesByCategory).map(([cat, amt]) => {
                  const catInfo = CATEGORY_LABELS[cat as ExpenseCategory] || { label: cat };
                  const pct = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium text-[#332219]">
                        <span className="truncate max-w-[160px]">{catInfo.label}</span>
                        <span>{pct.toFixed(0)}% ({formatCurrency(amt)})</span>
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
                Origem das Vendas
              </h4>
              <div className="space-y-2">
                {Object.entries(salesByChannel).map(([ch, amt]) => {
                  const chInfo = CHANNEL_LABELS[ch as SaleChannel] || { label: ch };
                  const pct = totalRevenue > 0 ? (amt / totalRevenue) * 100 : 0;
                  return (
                    <div key={ch} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium text-[#332219]">
                        <span>{chInfo.label}</span>
                        <span>{pct.toFixed(0)}% ({formatCurrency(amt)})</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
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

      {/* --- ABA 2: LISTA DE VENDAS --- */}
      {activeSubTab === "sales" && (
        <div className="bg-white rounded-3xl p-6 border border-[#E8DCCF] shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE1]">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#332219]">
                Histórico de Vendas
              </h3>
              <p className="text-xs text-[#6E5D53]">
                Total de {filteredManualSales.length} venda(s) manual(is) somando {formatCurrency(totalManualSalesRevenue)}
              </p>
            </div>

            <button
              onClick={handleOpenNewSale}
              className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Registrar Venda</span>
            </button>
          </div>

          {filteredManualSales.length === 0 ? (
            <div className="text-center py-12 text-[#6E5D53] space-y-2">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#B87333]/40" />
              <p className="text-sm font-semibold">Nenhuma venda manual registrada no período selecionado.</p>
              <p className="text-xs text-[#9C8A7E]">
                Clique no botão acima para registrar suas vendas de WhatsApp, feirinhas ou encomendas.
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
                    <th className="py-3 px-3">Cliente / Contato</th>
                    <th className="py-3 px-3">Pagamento</th>
                    <th className="py-3 px-3">Total</th>
                    <th className="py-3 px-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4ECE1]">
                  {filteredManualSales.map((sale) => {
                    const chInfo = CHANNEL_LABELS[sale.channel] || { label: sale.channel, color: "bg-gray-100 text-gray-800" };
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
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${chInfo.color}`}>
                            {chInfo.label}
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
                            onClick={() => handleEditSale(sale)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-[#B87333] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                            title="Editar venda"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm(`Excluir a venda de "${sale.productName}"?`)) {
                                await deleteManualSale(sale.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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
      )}

      {/* --- ABA 3: LISTA DE COMPRAS DE INSUMOS --- */}
      {activeSubTab === "expenses" && (
        <div className="bg-white rounded-3xl p-6 border border-[#E8DCCF] shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4ECE1]">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#332219]">
                Compras de Insumos & Matérias-Primas
              </h3>
              <p className="text-xs text-[#6E5D53]">
                Total de {filteredExpenses.length} compra(s) somando {formatCurrency(totalExpenses)}
              </p>
            </div>

            <button
              onClick={handleOpenNewExpense}
              className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Comprar Insumo</span>
            </button>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12 text-[#6E5D53] space-y-2">
              <Package className="w-10 h-10 mx-auto text-amber-600/40" />
              <p className="text-sm font-semibold">Nenhum insumo registrado no período selecionado.</p>
              <p className="text-xs text-[#9C8A7E]">
                Clique no botão acima para cadastrar compras de ceras, essências, vidros e embalagens.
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
                    const catInfo = CATEGORY_LABELS[exp.category] || { label: exp.category, color: "bg-gray-100 text-gray-800" };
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
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${catInfo.color}`}>
                            {catInfo.label}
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
                              if (window.confirm(`Excluir compra de "${exp.description}"?`)) {
                                await deleteExpense(exp.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Excluir despesa"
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
      )}

      {/* --- MODAL: REGISTRAR / EDITAR COMPRA DE INSUMO --- */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="fixed inset-0" onClick={() => setIsExpenseModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E8DCCF] z-10 p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4ECE1] mb-5">
              <h3 className="font-serif text-2xl font-bold text-[#332219]">
                {editingExpense ? "Editar Compra de Insumo" : "Nova Compra de Insumo / Matéria-Prima"}
              </h3>
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Descrição do Insumo <span className="text-[#B87333]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  placeholder="Ex: Cera de Soja e Coco 5kg, Potes de Vidro 180ml, Essência Peter Paiva..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Categoria <span className="text-[#B87333]">*</span>
                  </label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseCategory })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  >
                    <option value="cera">Cera / Parafina Vegetal</option>
                    <option value="essencia">Essência / Fragrância</option>
                    <option value="recipiente">Potes / Vidros / Formas</option>
                    <option value="pavio">Pavios & Ilhoses</option>
                    <option value="embalagem">Embalagens & Etiquetas</option>
                    <option value="equipamento">Equipamentos / Utensílios</option>
                    <option value="marketing">Marketing & Divulgação</option>
                    <option value="outros">Outros Insumos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Valor Total Pago (R$) <span className="text-[#B87333]">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    placeholder="Ex: 150.00"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={expenseForm.quantity}
                    onChange={(e) => setExpenseForm({ ...expenseForm, quantity: e.target.value })}
                    placeholder="Ex: 5"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Unidade
                  </label>
                  <input
                    type="text"
                    value={expenseForm.unit}
                    onChange={(e) => setExpenseForm({ ...expenseForm, unit: e.target.value })}
                    placeholder="kg, un, ml, etc."
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Data da Compra
                  </label>
                  <input
                    type="date"
                    required
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Fornecedor / Onde Comprou
                </label>
                <input
                  type="text"
                  value={expenseForm.supplier}
                  onChange={(e) => setExpenseForm({ ...expenseForm, supplier: e.target.value })}
                  placeholder="Ex: Peter Paiva, Mercado Livre, Distribuidora local..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Observações (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                  placeholder="Ex: Frete incluso, material para 20 velas grandes..."
                  className="w-full px-4 py-2 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden text-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#F4ECE1] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs text-[#6E5D53] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  {editingExpense ? "Salvar Alterações" : "Registrar Compra"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: REGISTRAR / EDITAR VENDA MANUAL --- */}
      {isSaleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="fixed inset-0" onClick={() => setIsSaleModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E8DCCF] z-10 p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4ECE1] mb-5">
              <h3 className="font-serif text-2xl font-bold text-[#332219]">
                {editingSale ? "Editar Venda" : "Registrar Nova Venda (Externa / Presencial)"}
              </h3>
              <button
                onClick={() => setIsSaleModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSale} className="space-y-4 text-xs sm:text-sm">
              {/* Seleção do Produto do Catálogo ou Nome Avulso */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Vela / Produto <span className="text-[#B87333]">*</span>
                </label>
                <div className="space-y-2">
                  <select
                    value={saleForm.productId}
                    onChange={(e) => handleSelectProductChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  >
                    <option value="">Escolher do Catálogo Selumi...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatCurrency(p.price)} ({p.category})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    required
                    value={saleForm.productName}
                    onChange={(e) => setSaleForm({ ...saleForm, productName: e.target.value })}
                    placeholder="Ou digite o nome do produto vendido (ex: Kit 3 Velas, Lembrancinha...)"
                    className="w-full px-4 py-2 rounded-xl border border-[#E8DCCF] bg-white text-xs focus:border-[#B87333] outline-hidden"
                  />
                </div>
              </div>

              {/* Essência */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Aroma / Essência
                </label>
                <select
                  value={saleForm.scentName}
                  onChange={(e) => setSaleForm({ ...saleForm, scentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                >
                  <option value="">Nenhum / Não especificado</option>
                  {scents.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Quantidade <span className="text-[#B87333]">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={saleForm.quantity}
                    onChange={(e) => handleSaleQuantityChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Valor Unitário (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={saleForm.unitPrice}
                    onChange={(e) => handleSaleUnitPriceChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Total da Venda (R$) <span className="text-[#B87333]">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={saleForm.totalAmount}
                    onChange={(e) => setSaleForm({ ...saleForm, totalAmount: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B87333] bg-emerald-50 text-emerald-800 font-bold outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Data da Venda
                  </label>
                  <input
                    type="date"
                    required
                    value={saleForm.date}
                    onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Canal da Venda
                  </label>
                  <select
                    value={saleForm.channel}
                    onChange={(e) => setSaleForm({ ...saleForm, channel: e.target.value as SaleChannel })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  >
                    <option value="whatsapp">WhatsApp Direto</option>
                    <option value="presencial">Presencial / Ateliê</option>
                    <option value="feira">Feira / Bazar</option>
                    <option value="instagram">Instagram Direct</option>
                    <option value="encomenda">Encomenda Especial</option>
                    <option value="outro">Outro Canal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Forma de Pagamento
                  </label>
                  <select
                    value={saleForm.paymentMethod}
                    onChange={(e) => setSaleForm({ ...saleForm, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden cursor-pointer"
                  >
                    <option value="pix">PIX</option>
                    <option value="dinheiro">Dinheiro em Espécie</option>
                    <option value="cartao_credito">Cartão de Crédito</option>
                    <option value="cartao_debito">Cartão de Débito</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Nome do Cliente (Opcional)
                  </label>
                  <input
                    type="text"
                    value={saleForm.customerName}
                    onChange={(e) => setSaleForm({ ...saleForm, customerName: e.target.value })}
                    placeholder="Ex: Ana Clara"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                    Telefone / WhatsApp (Opcional)
                  </label>
                  <input
                    type="text"
                    value={saleForm.customerPhone}
                    onChange={(e) => setSaleForm({ ...saleForm, customerPhone: e.target.value })}
                    placeholder="Ex: (11) 99999-9999"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#332219] mb-1">
                  Observações (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={saleForm.notes}
                  onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })}
                  placeholder="Ex: Entregue em mãos, cliente pediu laço dourado..."
                  className="w-full px-4 py-2 rounded-xl border border-[#E8DCCF] bg-[#FAF7F2]/40 focus:border-[#B87333] outline-hidden text-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#F4ECE1] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSaleModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs text-[#6E5D53] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#B87333] hover:bg-[#9E5F28] text-white px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  {editingSale ? "Salvar Alterações" : "Registrar Venda"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
