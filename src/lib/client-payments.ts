type ClientRecord = { id?: string; customerPhone?: string };

export function clientKey(record: ClientRecord) {
  const phone = (record.customerPhone ?? "").replace(/\D/g, "");
  return phone.length >= 10 ? phone : String(record.id);
}

export function activePaymentPlans<T extends ClientRecord>(plans: T[], archivedClients: string[]) {
  const archived = new Set(archivedClients);
  return plans.filter(plan => !archived.has(clientKey(plan)));
}
