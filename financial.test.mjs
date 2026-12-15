import { test } from "node:test";
import assert from "node:assert/strict";
import { installments, setPaymentDate } from "./src/lib/installments.ts";
import { activePaymentPlans, clientKey } from "./src/lib/client-payments.ts";

test("arquivar e restaurar cliente inclui parcelas pagas e abertas de todos os pedidos pelo telefone", () => {
  const sales = [
    { id: "a", customerPhone: "(11) 90000-0001", paid: true },
    { id: "b", customerPhone: "11900000001", paid: false },
    { id: "c", customerPhone: "11900000002", paid: false },
  ];
  assert.deepEqual(activePaymentPlans(sales, [clientKey(sales[0])]), [sales[2]]);
  assert.deepEqual(activePaymentPlans(sales, []), sales);
});

test("sem DDD, o arquivo afeta só o registro selecionado", () => {
  const sales = [{ id: "a", customerPhone: "900000001" }, { id: "b", customerPhone: "900000001" }, { id: "c" }];
  assert.deepEqual(activePaymentPlans(sales, ["a"]), sales.slice(1));
});

const today = "2026-01-31";
test("entrada e saldo sem perder centavos e sem deslocar o fim de mês", () => {
  const rows = installments(10001, 1000, 3, today, today);
  assert.deepEqual(rows.map(r => r.cents), [1000,3001,3000,3000]);
  assert.deepEqual(rows.map(r => r.due), [today,today,"2026-02-28","2026-03-31"]);
  assert.equal(rows[0].paid,today);
  assert.ok(rows.slice(1).every(r => !r.paid));
});
test("pagamento integral e vencimento futuro", () => {
  assert.deepEqual(installments(1200,1200,1,today,today), [{ cents:1200, due:today, paid:today }]);
  assert.deepEqual(installments(1200,0,1,"2026-03-30",today), [{ cents:1200, due:"2026-03-30" }]);
});
test("rejeita entrada excessiva, negativos e parcelas menores que um centavo", () => {
  for (const args of [[100,101,1],[100,-1,1],[2,0,3],[100,0,0],[100,0,1.1]]) {
    assert.deepEqual(installments(...args,today,today), []);
  }
});

test("estorno reabre uma parcela sem alterar entrada, vencimentos ou saldo contratado", () => {
  const original = installments(10001, 1000, 3, today, today);
  const paid = setPaymentDate(original, 1, today);
  const reopened = setPaymentDate(paid, 1);
  assert.equal(paid[1].paid, today);
  assert.deepEqual(JSON.parse(JSON.stringify(reopened)), original);
  assert.equal(reopened.filter(p => !p.paid).reduce((sum,p)=>sum+p.cents,0), 9001);
});
