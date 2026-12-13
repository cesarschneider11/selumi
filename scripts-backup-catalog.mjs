import { createClient } from "@supabase/supabase-js";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env["\uFEFFNEXT_PUBLIC_SUPABASE_URL"], process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const backup = {};
for (const table of ["products", "scents", "store_config"]) {
  const rows = [];
  let total;
  do {
    const { data, count, error } = await db.from(table).select("*", { count: "exact" })
      .order("id").range(rows.length, rows.length + 49);
    if (error) throw new Error(table + " " + error.message);
    assert.ok(data.length && (total === undefined || count === total), table);
    total = count;
    rows.push(...data);
  } while (rows.length < total);
  assert.equal(rows.length, total);
  assert.equal(new Set(rows.map(r => r.id)).size, total);
  backup[table] = rows;
  console.log(table, total);
}
mkdirSync(".private-backups", {recursive:true});
const path = ".private-backups/catalog-" + Date.now() + ".json";
writeFileSync(path, JSON.stringify(backup), {flag:"wx"});
assert.deepEqual(JSON.parse(readFileSync(path,"utf8")), backup);
console.log("OK",path);
