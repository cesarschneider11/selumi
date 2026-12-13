"use client";

import { useState } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { installments } from "@/lib/installments";
import type { FinancialSale, SalePlan, SaleChannel } from "@/types";

const money = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const day = (date: string) => date.split("-").reverse().join("/");
const digits = (phone = "") => phone.replace(/\D/g, "");
const stages: SalePlan["stage"][] = ["Confirmado", "Em produção", "Em cura", "Pronto", "Entregue"];
const button = "rounded-xl bg-[#432e20] text-white px-4 py-2 font-semibold disabled:opacity-50 cursor-pointer";
const field = "block w-full rounded-xl border border-[#dfd2c6] bg-white px-3 py-2 mt-1 text-sm";
const tabs = ["Novo pedido", "Agenda", "Recebimentos", "Clientes"] as const;

type Tab = typeof tabs[number];

export function OrderDesk({active, navigate}:{active?:Tab; navigate?:(tab:Tab)=>void}) {
  const { plansReady, legacyWarning, products, scents, manualSales, orders, addManualSale, updateManualSale } = useCatalog();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const [localTab, setLocalTab] = useState<Tab | null>(null);
  const tab = active ?? localTab;
  function setTab(next: Tab) {
    if (navigate) navigate(next);
    else setLocalTab(next);
  }
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paidOn, setPaidOn] = useState(today);
  const [deposit, setDeposit] = useState("");
  const [count, setCount] = useState("1");
  const [due, setDue] = useState(today);
  const [paid, setPaid] = useState(false);
  const blank = () => ({ productId: products[0]?.id ?? "", scentName: "", quantity: "1", price: String(products[0]?.price ?? 0) });
  const [rows, setRows] = useState([blank()]);
  function change(index: number, patch: Partial<typeof rows[number]>) {
    setRows(rows.map((r,i) => i === index ? { ...r, ...patch } : r));
  }
  const items = rows.map(r => ({
    productId: r.productId, productName: products.find(p => p.id === r.productId)?.name ?? "",
    scentName: r.scentName, quantity: Number(r.quantity), unitPrice: Number(r.price),
    totalAmount: Math.round(Number(r.price) * 100) * Number(r.quantity) / 100,
  }));
  const total = items.reduce((sum,i) => sum + Math.round(i.totalAmount * 100), 0);
  const payments = installments(total, paid ? total : Math.round(Number(deposit)*100), Number(count), due, today);
  const planned = manualSales.flatMap(s => s.plan ? [{ ...s, plan: s.plan }] : []);
  const agenda = planned.filter(s => s.plan.stage !== "Entregue")
    .sort((a,b) => (a.plan.delivery || "9999").localeCompare(b.plan.delivery || "9999") || a.createdAt.localeCompare(b.createdAt));
  const bills = planned.flatMap(s => s.plan.payments.map((p,index) => ({ s, p, index })))
    .sort((a,b) => a.p.due.localeCompare(b.p.due));
  const open = bills.filter(b => !b.p.paid);
  const sum = (list: typeof bills) => money(list.reduce((n,b) => n + b.p.cents, 0));
  const history = [
    ...manualSales.map(s => ({ ...s, label: s.productName, amount: s.totalAmount, state: s.plan?.stage ?? "Venda manual" })),
    ...orders.map(o => ({ ...o, date: o.createdAt.slice(0,10), label: o.items.map(i => i.product?.name).join(", "), amount: o.total, state: "Site · " + o.status, plan: undefined })),
  ].sort((a,b) => b.date.localeCompare(a.date));
  const clients = new Map<string, typeof history>();
  for (const h of history) {
    const number = digits(h.customerPhone);
    const key = number.length >= 10 ? number : String(h.id);
    if (!clients.has(key)) clients.set(key, []);
    clients.get(key)!.push(h);
  }

  async function save(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      setMessage("Alteração salva.");
    } catch {
      setMessage("Gravação não confirmada. Confira o histórico e a conexão antes de repetir. Pedidos completos exigem a atualização do banco.");
    } finally { setBusy(false); }
  }
  function update(s: FinancialSale & { plan: SalePlan }, changes: Partial<SalePlan>) {
    return save(() => updateManualSale({ ...s, plan: { ...s.plan, ...changes, version: s.plan.version + 1 } }));
  }

  return <section className="bg-white rounded-3xl border border-[#e8dccf] p-5 space-y-4 text-sm text-[#432e20]">
    <div className="flex flex-wrap justify-between gap-2">
      <h3 className="font-serif font-bold text-xl">Pedidos e clientes</h3>
      <span className="text-xs text-stone-600">Todos os períodos · Valores dos pedidos com plano de pagamento</span>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {[
        ["Entregas em aberto", agenda.length],
        ["Recebido", sum(bills.filter(b => b.p.paid))],
        ["A receber", sum(open)],
        ["Em atraso", sum(open.filter(b => b.p.due < today))],
      ].map(([label,value]) => <div key={label} className="rounded-xl bg-[#faf7f2] p-3">{label}<strong className="block text-lg">{value}</strong></div>)}
    </div>
    {legacyWarning && <p role="alert" className="rounded-xl bg-amber-50 p-3">{legacyWarning}</p>}
    {!plansReady && <p>Pedidos completos aguardam a atualização do banco. Vendas simples e histórico continuam disponíveis.</p>}
    <div className="flex flex-wrap gap-2">{tabs.map(t => <button disabled={!plansReady && t !== "Clientes"} key={t} aria-expanded={tab === t} onClick={() => { if (!navigate && tab === t) setLocalTab(null); else setTab(t); setMessage(""); }}
      className={tab === t ? button : "border border-[#dfd2c6] rounded-xl px-4 py-2 cursor-pointer"}>{t}</button>)}</div>
    {message && <p role="status">{message}</p>}
    {tab === "Novo pedido" && <form onSubmit={e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      if (!payments.length || !name.trim() || items.some(i => !i.productName)) return setMessage("Confira nome, produtos, entrada e parcelas.");
      save(async () => {
        await addManualSale({
          customerName: name.trim(), customerPhone: phone.trim(), date: String(form.get("date")),
          notes: String(form.get("notes")), paymentMethod: String(form.get("method")), channel: form.get("channel") as SaleChannel,
          productName: items.map(i => i.productName).join(", "), quantity: items.reduce((n,i) => n+i.quantity,0),
          unitPrice: items.length === 1 ? items[0].unitPrice : 0, totalAmount: total/100,
          plan: { items, payments, stage: "Confirmado", delivery: String(form.get("delivery")), version: 1 },
        });
        setRows([blank()]); setName(""); setPhone(""); setCount("1"); setDeposit(""); setPaid(false); setDue(today); setTab("Agenda");
      });
    }}>
      <fieldset disabled={busy} className="space-y-4 min-w-0">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label>Cliente<input className={field} required value={name} onChange={e => setName(e.target.value)} /></label>
          <label>Telefone com DDD<input type="tel" className={field} value={phone} onChange={e => setPhone(e.target.value)} /></label>
          <label>Data da venda<input name="date" className={field} type="date" defaultValue={today} max={today} required /></label>
          <label>Entrega prevista<input name="delivery" className={field} type="date" required /></label>
        </div>
        {rows.map((r,i) => <div key={i} className="grid grid-cols-2 lg:grid-cols-5 gap-2 bg-[#faf7f2] p-3 rounded-xl">
          <label>Produto {i+1}<select className={field} required value={r.productId} onChange={e => change(i,{ productId:e.target.value, price:String(products.find(p => p.id === e.target.value)?.price ?? 0) })}>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Aroma<select className={field} value={r.scentName} onChange={e => change(i,{scentName:e.target.value})}>
            <option value="">Sem aroma</option>{scents.map(s => <option key={s.id}>{s.name}</option>)}</select></label>
          <label>Quantidade<input type="number" required min="1" className={field} value={r.quantity} onChange={e => change(i,{ quantity:e.target.value })}/></label>
          <label>Preço unitário<input type="number" required step="0.01" min="0.01" className={field} value={r.price} onChange={e => change(i,{ price:e.target.value })}/></label>
          <div className="self-center font-semibold">{money(Math.round(items[i].totalAmount*100))}
            {rows.length > 1 && <button type="button" className="block text-red-700 text-xs" onClick={() => setRows(rows.filter((_,j) => i!==j))}>Remover item</button>}</div>
        </div>)}
        <div className="flex justify-between"><button className="underline" type="button" onClick={() => setRows([...rows,blank()])}>+ Adicionar produto</button><strong>Total {money(total)}</strong></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>Canal<select name="channel" className={field}>{["whatsapp","instagram","presencial","feira","encomenda","outro"].map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Forma de pagamento<select name="method" className={field}><option>Pix</option><option>Dinheiro</option><option>Cartão</option><option>Transferência</option></select></label>
          <label className="self-center"><input type="checkbox" checked={paid} onChange={e => setPaid(e.target.checked)} /> Recebido integralmente hoje</label>
          {!paid && <>
            <label>Entrada recebida hoje<input className={field} type="number" min="0" max={Math.max(0,total-1)/100} step="0.01" placeholder="0,00" value={deposit} onChange={e => setDeposit(e.target.value)}/></label>
            <label>Parcelas mensais do saldo<input className={field} required type="number" min="1" max="60" value={count} onChange={e => setCount(e.target.value)}/></label>
            <label>Primeiro vencimento<input className={field} required type="date" value={due} onChange={e => setDue(e.target.value)}/></label>
          </>}
        </div>
        <div className="flex flex-wrap gap-3">{payments.map((p,i) => <span key={i}>{p.paid ? "Pago" : "Vence"} {day(p.due)} · {money(p.cents)}</span>)}</div>
        <label className="block">Observações e entrega<input name="notes" className={field}/></label>
        <button className={button}>Salvar pedido</button>
      </fieldset>
    </form>}
    {tab === "Agenda" && <>
      {!agenda.length && <p>Nenhuma entrega em aberto nos pedidos com agendamento.</p>}
      {agenda.map((s,i) => <div key={s.id} className="border-t border-stone-200 pt-3 flex flex-wrap gap-3 justify-between">
        <div><strong>{i+1}. {s.customerName} · {money(Math.round(s.totalAmount*100))}</strong>
          <p>{s.plan.items.map(it => [it.quantity+"× "+it.productName,it.scentName].filter(Boolean).join(" · ")).join(", ")}</p>
          <p>{s.notes}</p></div>
        <div className="flex flex-wrap gap-2">
          <label className={s.plan.delivery < today ? "text-red-700" : ""}>{s.plan.delivery < today ? "Atrasado" : s.plan.delivery === today ? "Hoje" : "Entrega"}
            <input type="date" key={s.plan.delivery} disabled={busy} className={field} defaultValue={s.plan.delivery} onBlur={e => {
              const delivery=e.target.value;
              e.target.value=s.plan.delivery;
              if (delivery && delivery !== s.plan.delivery) update(s,{delivery});
            }}/></label>
          <label>Produção<select disabled={busy} className={field} value={s.plan.stage} onChange={e => update(s,{stage:e.target.value as SalePlan["stage"]})}>
            {stages.map(st => <option key={st}>{st}</option>)}</select></label>
        </div>
      </div>)}
    </>}
    {tab === "Recebimentos" && <>
      <label>Data do recebimento<input type="date" className={field+" max-w-xs"} max={today} value={paidOn} onChange={e => setPaidOn(e.target.value)}/></label>
      {!open.length && <p>Nenhuma parcela em aberto.</p>}
      {open.map(({s,p,index}) => <div key={s.id+":"+index} className="flex flex-wrap gap-2 justify-between border-t border-stone-200 pt-3">
        <div><strong>{s.customerName} · {money(p.cents)}</strong> · {s.paymentMethod} · {s.productName}
          <p className={p.due < today ? "text-red-700" : ""}>{p.due < today ? "Em atraso" : "Vencimento"} · {day(p.due)}</p></div>
        <button className={button} disabled={busy || !paidOn || paidOn>today} onClick={() => {
          if (confirm("Confirmar recebimento de "+money(p.cents)+" em "+day(paidOn)+"?"))
            update(s,{payments:s.plan.payments.map((pay,j) => index===j ? {...pay,paid:paidOn} : pay)});
        }}>Registrar recebimento</button>
      </div>)}
    </>}
    {tab === "Clientes" && <>
      <input aria-label="Buscar cliente" className={field} placeholder="Buscar nome ou telefone" value={query} onChange={e => setQuery(e.target.value)}/>
      <p className="text-xs">Histórico por telefone com DDD. Sem telefone completo, cada compra aparece separadamente.</p>
      {[...clients.entries()].filter(([,list]) => list.some(h => (h.customerName ?? "").toLowerCase().includes(query.toLowerCase()) ||
        (digits(query) && digits(h.customerPhone).includes(digits(query))))).map(([key,list]) => {
        const h=list[0];
        return <details className="border-t border-stone-200 pt-3" key={key}>
          <summary className="cursor-pointer font-semibold">{h.customerName || "Sem nome"} · {h.customerPhone} · {list.length} registro(s)</summary>
          <button hidden={!plansReady} className="underline my-2" onClick={() => { setName(h.customerName ?? ""); setPhone(h.customerPhone ?? ""); setTab("Novo pedido"); }}>Novo pedido para este cliente</button>
          {list.map(r => <div key={r.id} className="py-2">
            <strong>{day(r.date)} · {r.label} · {money(Math.round(r.amount*100))}</strong> · {r.state}
            {r.plan?.items.map((item,i) => <p key={i}>{item.quantity} × {item.productName} {item.scentName} · {money(Math.round(item.totalAmount*100))}</p>)}
            {r.plan?.payments.map((p,i) => <p key={i}>{money(p.cents)} · {p.paid ? "Pago em "+day(p.paid) : "Vencimento "+day(p.due)}</p>)}
            {!r.plan && <p>Pagamento sem confirmação registrada</p>}
          </div>)}
        </details>;
      })}
    </>}
  </section>;
}
