"use client";

import { useState } from "react";
import { useCatalog } from "@/context/CatalogContext";

export function Trash() {
  const { trash, changeArchive, archiveReady } = useCatalog();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const rows = [
    ...trash.sales.map(s => ({
      type: "sale" as const, id: s.id, date: s.date, amount: s.totalAmount,
      label: [s.plan ? "Pedido" : "Venda", s.customerName, s.productName].filter(Boolean).join(" · "),
    })),
    ...trash.expenses.map(e => ({
      type: "expense" as const, id: e.id, date: e.date, amount: e.amount,
      label: "Compra · " + e.description,
    })),
  ].sort((a,b) => b.date.localeCompare(a.date));

  async function restore(row: typeof rows[number]) {
    if (!window.confirm("Restaurar " + row.label + "? Os valores voltarão aos totais, com as parcelas e entregas vinculadas.")) return;
    setBusy(true);
    try {
      await changeArchive(row.type, row.id, true);
      setMessage("Registro restaurado.");
    } catch {
      setMessage("Restauração não confirmada. Recarregue o painel para conferir.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="rounded-2xl bg-white p-5 text-sm space-y-4">
    <h1 className="text-3xl">Lixeira</h1>
    <p>Os registros aqui ficam fora dos totais. Para restaurar um cliente, abra Clientes e selecione Ver clientes arquivados.</p>
    <p role="status">{message}</p>
    {archiveReady && !rows.length && <p>A lixeira está vazia.</p>}
    {rows.map(row => <div key={row.type+row.id} className="flex flex-wrap justify-between items-center gap-2 border-t border-stone-200 pt-3">
      <div><strong>{row.label}</strong>
        <p>{row.date.split("-").reverse().join("/")} · {row.amount.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>
      </div>
      <button disabled={busy || !archiveReady} onClick={()=>restore(row)} className="min-h-11 rounded-xl px-4 bg-[#432e20] text-white disabled:opacity-50">Restaurar</button>
    </div>)}
  </section>;
}
