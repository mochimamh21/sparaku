import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWalletForm } from "./validate";

function fd(entries: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
}

test("parseWalletForm menerima input valid", () => {
  const r = parseWalletForm(fd({ name: " BCA ", type: "BANK", openingBalance: "10000" }));
  assert.ok("input" in r);
  assert.deepEqual(r.input, { name: "BCA", type: "BANK", openingBalance: 10000 });
});

test("parseWalletForm menolak nama kosong", () => {
  const r = parseWalletForm(fd({ name: "  ", type: "CASH", openingBalance: "0" }));
  assert.ok("fieldErrors" in r && r.fieldErrors.name);
});

test("parseWalletForm menolak jenis tidak sah", () => {
  const r = parseWalletForm(fd({ name: "X", type: "CRYPTO", openingBalance: "0" }));
  assert.ok("fieldErrors" in r && r.fieldErrors.type);
});

test("parseWalletForm menolak saldo negatif", () => {
  const r = parseWalletForm(fd({ name: "X", type: "CASH", openingBalance: "-1" }));
  assert.ok("fieldErrors" in r && r.fieldErrors.openingBalance);
});
