"use client";

import { useEffect, useState } from "react";
import { setPaymentDate } from "@/lib/installments";
import { activePaymentPlans } from "@/lib/client-payments";
import { useCatalog } from "@/context/CatalogContext";

const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = (day: string) => day.split("-").reverse().join("/");

export function useBusinessDay() {
  const [today, setToday] = useState(() => localDay.format(new Date()));
  useEffect(() => {
    const refresh = () => setToday(localDay.format(new Date()));
    const timer = window.setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return today;
}

export function Receivables({ today, showAll }: { today: string; showAll?: () => void }) {
  const { manualSales, archivedClients, updateManualSale } = useCatalog();
  const [selected, setSelected] = useState("");
  const [paidOn, setPaidOn] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState("");

  const all = activePaymentPlans(manualSales, archivedClients).flatMap(sale => {
    const plan = sale.plan;
    if (!plan) return [];
    return plan.payments.flatMap((payment, index) => [{
      sale, plan, payment, index, key: sale.id + ":" + index,
    }]);
  }).sort((a,b) => a.payment.due.localeCompare(b.payment.due));

  const pending = all.filter(row=>!row.payment.paid);
  const received = all.filter(row=>row.payment.paid).sort((a,b)=>b.payment.paid!.localeCompare(a.payment.paid!));
  const sections = [
    { label: "Em atraso", color: "text-red-800 bg-red-50", rows: pending.filter(r => r.payment.due < today) },
    { label: "Vencem hoje", color: "text-amber-900 bg-amber-50", rows: pending.filter(r => r.payment.due === today) },
    { label: "Próximos vencimentos", color: "text-[#604834] bg-[#faf7f2]", rows: pending.filter(r => r.payment.due > today) },
  ];

  async function confirm(row: typeof pending[number], undo = false) {
    if (busy || (!undo && (!paidOn || paidOn > today))) return;
    setBusy(true);
    setNotice("");
    setError(false);
    const { sale, plan, index, payment } = row;
    try {
      await updateManualSale({
        ...sale, plan: {
          ...plan, version: plan.version + 1,
          payments: setPaymentDate(plan.payments, index, undo ? undefined : paidOn),
        },
      });
      setSelected("");
      setNotice(undo ? "Recebimento desfeito. A parcela voltou a ficar em aberto." : currency.format(payment.cents / 100) + " de " + (sale.customerName || "cliente") + " recebidos em " + date(paidOn) + ".");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return <section aria-label="Contas a receber" className="min-w-0 text-sm">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-2xl font-semibold">Contas a receber</h2>
      {showAll && <button className="min-h-11 underline cursor-pointer text-[#754724]" onClick={showAll}>Ver todas ({pending.length})</button>}
    </div>
    <p role="status" className="text-emerald-800 break-words">{notice}</p>
    {error && !selected && <p role="alert" className="text-red-800">Alteração não confirmada. Recarregue o painel.</p>}
    {!showAll && <details className="mt-3 rounded-xl bg-stone-50 px-3">
      <summary className="py-3 font-semibold cursor-pointer">Recebimentos confirmados ({received.length})</summary>
      {received.map(row=><div key={row.key} className="border-t py-2 flex flex-wrap items-center justify-between gap-2">
        <div><strong>{row.sale.customerName} · {currency.format(row.payment.cents/100)}</strong>
          <p>{row.sale.productName} · Parcela {row.index+1} · Pago em {date(row.payment.paid!)}</p></div>
        <button disabled={busy} className="min-h-11 px-3 text-red-800 underline" onClick={()=>{
          if(window.confirm("Desfazer o registro de "+currency.format(row.payment.cents/100)+" de "+row.sale.customerName+"? A parcela voltará a ficar em aberto. Isso não devolve dinheiro.")){
            setSelected("");
            confirm(row,true);
          }
        }}>Desfazer recebimento</button>
      </div>)}
    </details>}
    {!pending.length && <p className="mt-2 text-stone-600">Nenhuma parcela em aberto.</p>}
    {sections.map(({ label, color, rows }) => {
      if (!rows.length) return null;
      const visible = showAll ? rows.slice(0,3) : rows;
      return <div key={label} className="mt-3">
        <h3 className={"flex flex-wrap justify-between gap-1 px-3 py-2 rounded-xl font-sans font-semibold "+color}>
          <span>{label} ({rows.length})</span>
          <span>{currency.format(rows.reduce((sum,r) => sum+r.payment.cents,0)/100)}</span>
        </h3>
        {visible.map(row => {
          const { sale, payment, key } = row;
          const days = (Date.parse(today) - Date.parse(payment.due)) / 86400000;
          return <article key={key} className="border-b border-stone-100 py-3 last:border-0">
            <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap justify-between gap-x-3 font-semibold text-base">
                  <span className="break-words min-w-0">{sale.customerName || "Sem nome"}</span>
                  <span className="tabular-nums">{currency.format(payment.cents/100)}</span>
                </div>
                <p className="text-stone-600 break-words">{sale.productName} · {sale.paymentMethod}</p>
                <p className={days>0 ? "font-semibold text-red-800" : "text-stone-700"}>
                  {days>0 ? "Venceu em " : "Vence em "}{date(payment.due)}
                  {days>0 && " · "+days+(days===1?" dia":" dias")+" de atraso"}
                </p>
              </div>
              {selected !== key && <button disabled={busy} onClick={() => {
                setSelected(key); setPaidOn(today); setError(false); setNotice("");
              }} className="min-h-11 rounded-xl px-4 sm:ml-4 border border-[#cdb7a4] cursor-pointer font-semibold hover:bg-[#faf7f2]">Registrar recebimento</button>}
            </div>
            {selected === key && <form className="mt-3 rounded-xl bg-[#faf7f2] p-3" onSubmit={e => { e.preventDefault(); confirm(row); }}>
              <label className="block">Data do recebimento
                <input type="date" required disabled={busy} max={today} value={paidOn} onChange={e => setPaidOn(e.target.value)}
                  className="mt-1 block min-h-11 text-base w-full min-w-0 border border-stone-300 bg-white rounded-lg px-2"/>
              </label>
              {error && <p role="alert" className="mt-2 text-red-800">Recebimento não confirmado. Recarregue o painel para conferir a parcela antes de tentar novamente.</p>}
              <div className="flex flex-wrap-reverse gap-2 mt-3">
                <button type="button" disabled={busy} className="min-h-11 grow cursor-pointer" onClick={()=>setSelected("")}>Cancelar</button>
                <button type="submit" disabled={busy || !paidOn || paidOn>today} className="min-h-11 grow rounded-xl bg-[#432e20] px-3 text-white disabled:opacity-50 cursor-pointer">{busy ? "Salvando…" : "Confirmar "+currency.format(payment.cents/100)}</button>
              </div>
            </form>}
          </article>;
        })}
        {visible.length<rows.length && <button className="min-h-11 underline cursor-pointer" onClick={showAll}>Ver mais {rows.length-visible.length} em “{label}”</button>}
      </div>;
    })}
  </section>;
}
