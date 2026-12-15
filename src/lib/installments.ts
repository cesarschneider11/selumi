export function installments(total: number, deposit: number, count: number, first: string, today: string) {
  if (![total, deposit, count].every(Number.isSafeInteger) || deposit < 0 || total <= 0 ||
    deposit > total || count < 1 || count > 60) return [];
  const payments: { cents: number; due: string; paid?: string }[] = [];
  if (deposit) payments.push({ cents: deposit, due: today, paid: today });
  const balance = total - deposit;
  if (!balance) return payments;
  if (balance < count || !first) return [];
  const [year, month, day] = first.split("-").map(Number);
  for (let i = 0; i < count; i++) {
    const end = new Date(Date.UTC(year, month + i, 0));
    end.setUTCDate(Math.min(day, end.getUTCDate()));
    payments.push({
      cents: Math.floor(balance / count) + (i < balance % count ? 1 : 0),
      due: end.toISOString().slice(0, 10),
    });
  }
  return payments;
}

export function setPaymentDate(
  payments: { cents: number; due: string; paid?: string }[],
  index: number,
  paid?: string,
) {
  return payments.map((payment,i) => i === index ? { ...payment, paid } : payment);
}
