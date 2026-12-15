"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Receivables, useBusinessDay } from "./Receivables";
import { activePaymentPlans } from "@/lib/client-payments";
import { useCatalog } from "@/context/CatalogContext";

export type DeskTab = "Novo pedido" | "Agenda" | "Recebimentos" | "Clientes";
export type Section = DeskTab | "home" | "products" | "scents" | "orders" | "finance" | "settings" | "backup" | "trash";

const money = (value:number) => value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const dateLabel = (date:string) => date.split("-").reverse().slice(0,2).join("/");

export function AdminOverview({open}:{open:(tab:Section)=>void}) {
  const {manualSales, archivedClients, orders, plansReady, legacyWarning} = useCatalog();
  const today = useBusinessDay();
  const [year,month] = today.split("-").map(Number);
  const [offset,setOffset] = useState(0);
  const [selected,select] = useState("");
  const first = new Date(year,month-1+offset,1);
  const days = new Date(year,month+offset,0).getDate();
  const prefix = first.getFullYear()+"-"+String(first.getMonth()+1).padStart(2,"0");
  const plans = manualSales.flatMap(s=>s.plan ? [{...s,plan:s.plan}] : []);
  const agenda = plans.filter(s=>!s.plan.deliveryCancelled && s.plan.stage!=="Entregue").sort((a,b)=>a.plan.delivery.localeCompare(b.plan.delivery));
  const bills = activePaymentPlans(plans, archivedClients).flatMap(s=>s.plan.payments);
  const due = bills.filter(p=>!p.paid);
  const pending = orders.filter(o=>o.status==="pendente").length;
  const cards: [string,string,Section,string][] = [
    ["Entregas de hoje",String(agenda.filter(s=>s.plan.delivery===today).length),"Agenda",agenda.filter(s=>s.plan.delivery<today).length+" em atraso"],
    ["Pedidos do site",String(pending),"orders","Aguardando confirmação"],
    ["Recebido no mês",money(bills.reduce((n,p)=>n+(p.paid?.startsWith(today.slice(0,7))?p.cents:0),0)/100),"Recebimentos","Pagamentos registrados"],
    ["A receber",money(due.reduce((n,p)=>n+p.cents,0)/100),"Recebimentos",money(due.filter(p=>p.due<today).reduce((n,p)=>n+p.cents,0)/100)+" vencidos"],
  ];
  const months = Array.from({length:6},(_,i)=>{
    const d = new Date(year,month-6+i,1);
    const key = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
    const sales = manualSales.filter(s=>s.date.startsWith(key)).reduce((n,s)=>n+s.totalAmount,0);
    const site = orders.filter(o=>(o.status==="confirmado"||o.status==="entregue") && o.createdAt.startsWith(key)).reduce((n,o)=>n+o.total,0);
    return { label:d.toLocaleString("pt-BR",{month:"short"}), value:sales+site };
  });
  const max = Math.max(1,...months.map(m=>m.value));
  const list = selected ? agenda.filter(s=>s.plan.delivery===selected) : agenda.slice(0,5);
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs text-[#8b572d] font-semibold capitalize">{new Date(today+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})}</p>
        <h1 className="text-4xl font-semibold mt-1">Visão geral</h1></div>
      <button onClick={()=>open(plansReady?"Novo pedido":"finance")} className="flex items-center gap-2 min-h-11 bg-[#754724] hover:bg-[#56351c] text-white px-5 py-3 text-sm rounded-xl cursor-pointer"><Plus size={16}/>{plansReady?"Novo pedido":"Venda simples"}</button>
    </div>
    {!plansReady && <p className="bg-amber-50 p-3 rounded-xl text-sm">Agenda e parcelas aguardam a atualização do banco. As vendas simples continuam no Financeiro.</p>}
    {legacyWarning && <p className="bg-amber-50 p-3 text-sm rounded-xl">{legacyWarning}</p>}
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{cards.map(([label,value,tab,detail],i)=>
      <button key={label} onClick={()=>open(tab)} className={"text-left p-3 sm:p-5 rounded-2xl border border-[#e8dccf] cursor-pointer transition hover:shadow-md "+(i===0?"bg-[#39271e] text-white":"bg-white")}>
        <span className="flex justify-between gap-1 text-xs font-semibold">{label}<ArrowUpRight size={15}/></span>
        <strong className="block my-2 text-base md:text-2xl tabular-nums break-words">{plansReady||i===1?value:"—"}</strong>
        <span className="text-xs opacity-80">{plansReady||i===1?detail:"Aguardando ativação"}</span>
      </button>)}</div>
    {plansReady && <div className="bg-white p-3 sm:p-5 rounded-2xl border border-[#e8dccf]">
      <Receivables today={today} showAll={()=>open("Recebimentos")}/>
    </div>}
    <div className="grid xl:grid-cols-2 gap-4">
      <section className="bg-white p-5 rounded-2xl border border-[#e8dccf]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-2xl capitalize">{first.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</h2>
          <div className="flex gap-2">{[-1,1].map(n=><button key={n} className="p-2 rounded-lg hover:bg-[#faf7f2] cursor-pointer" aria-label={n<0?"Mês anterior":"Mês seguinte"} onClick={()=>{setOffset(offset+n);select("");}}>{n<0?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button>)}</div>
        </div>
        <div className="grid grid-cols-7 text-center gap-1 text-xs">
          {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(w=><span className="text-stone-500 mb-2" key={w}>{w}</span>)}
          {Array.from({length:days},(_,i)=>{
            const date = prefix+"-"+String(i+1).padStart(2,"0");
            const count = agenda.filter(s=>s.plan.delivery===date).length;
            return <button key={date} style={i===0?{gridColumnStart:first.getDay()+1}:undefined} aria-label={date+", "+count+" entregas"} aria-pressed={date===selected}
              onClick={()=>select(selected===date?"":date)} className={"relative rounded-xl h-10 cursor-pointer "+(selected===date?"bg-[#39271e] text-white":date===today?"bg-[#f1dfc8] font-bold":"hover:bg-[#faf7f2]")}>
              {i+1}{count>0 && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#c47b39]"/>}</button>;
          })}
        </div>
        <p className="text-xs text-stone-600 mt-4"><span className="inline-block w-2 h-2 rounded-full bg-[#c47b39] mr-2"/>Entrega em aberto · Selecione um dia para ver os pedidos.</p>
      </section>
      <section className="bg-white p-5 rounded-2xl border border-[#e8dccf]">
        <div className="flex justify-between items-center gap-2"><h2 className="font-semibold text-2xl">{selected?"Entregas de "+dateLabel(selected):"Fila de entregas"}</h2>
          <button className="text-xs underline cursor-pointer" onClick={()=>open("Agenda")}>Abrir agenda</button></div>
        {!list.length && <p className="text-sm text-stone-600 my-8">{plansReady?"Nenhuma entrega em aberto para mostrar.":"Disponível após ativar os pedidos completos."}</p>}
        {list.map(s=><button key={s.id} onClick={()=>open("Agenda")} className="w-full flex gap-4 items-center text-left text-sm py-3 border-b border-stone-100 cursor-pointer">
          <span className={s.plan.delivery<today?"text-red-700":"text-[#85542f]"}>{dateLabel(s.plan.delivery)}</span>
          <span className="flex-1 min-w-0 truncate"><strong>{s.customerName}</strong><span className="block truncate text-stone-600 text-xs">{s.productName}</span></span>
          <span className="text-xs bg-[#faf7f2] rounded-lg p-2">{s.plan.stage}</span>
        </button>)}
      </section>
    </div>
    <section className="bg-white p-5 rounded-2xl border border-[#e8dccf]">
      <h2 className="font-semibold text-2xl">Vendas dos últimos seis meses</h2>
      <p className="text-xs text-stone-600 mb-5">Vendas manuais e pedidos confirmados ou entregues pelo site. O recebimento pode ocorrer em outro mês.</p>
      {months.map(m=><div key={m.label} className="flex items-center gap-3 text-xs py-2"><span className="w-8 capitalize">{m.label}</span>
        <div className="flex-1 rounded-full bg-[#faf7f2]"><div className="rounded-full h-3 bg-[#ac7042]" style={{width:m.value/max*100+"%"}}/></div><span className="min-w-24 text-right tabular-nums">{money(m.value)}</span></div>)}
    </section>
  </div>;
}
