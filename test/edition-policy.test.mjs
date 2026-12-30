import test from "node:test";
import assert from "node:assert/strict";
import { workerFetch, applySecurityHeaders } from "../OceanHub_SECURITY_PATCHED_FINAL_v18.js";
import {
  isPaymentsEnabled,
  isPaymentRelatedPath,
  injectNoPaymentsUi
} from "../edition-policy.js";

test("payment features are opt-in and fail closed", () => {
  assert.equal(isPaymentsEnabled({ FEATURE_PAYMENTS_ENABLED: "true" }), true);
  assert.equal(isPaymentsEnabled({ FEATURE_PAYMENTS_ENABLED: "TRUE" }), true);
  assert.equal(isPaymentsEnabled({ FEATURE_PAYMENTS_ENABLED: "false" }), false);
  assert.equal(isPaymentsEnabled({}), false);
  assert.equal(isPaymentsEnabled({ FEATURE_PAYMENTS_ENABLED: "yes" }), false);
});

test("payment and seller settlement endpoints are disabled in free edition", () => {
  for (const path of [
    "/shop", "/shop/create-checkout", "/paypal/capture", "/paypal/webhook",
    "/pay", "/dlc", "/suscribirse", "/pay-subscription",
    "/renovar-suscripcion", "/cancelar-renovacion", "/comprar-pack",
    "/solicitar-retiro", "/admin/compras", "/invoice/abc",
    "/ocean/market", "/ocean/sellers/demo"
  ]) assert.equal(isPaymentRelatedPath(path), true, path);
  assert.equal(isPaymentRelatedPath("/profile"), false);
  assert.equal(isPaymentRelatedPath("/air-flow"), false);
});

test("free edition removes payment navigation and is idempotent", () => {
  const html = '<!doctype html><html><head></head><body><nav><a href="/shop">Shop</a><a href="/profile">Profile</a></nav></body></html>';
  const result = injectNoPaymentsUi(html);
  assert.match(result, /ocean-no-payments-edition/);
  assert.match(result, /href="\/profile"/);
  assert.equal(injectNoPaymentsUi(result), result);
  assert.equal(injectNoPaymentsUi("plain text"), "plain text");
});

test("Worker rejects payment routes server-side in the Free edition", async () => {
  const env = { FEATURE_PAYMENTS_ENABLED: "false" };
  for (const path of ["/shop", "/shop/create-checkout", "/paypal/webhook", "/suscribirse", "/comprar-pack", "/solicitar-retiro"]) {
    const response = await workerFetch(new Request("https://free.example" + path, { method: "POST" }), env);
    assert.equal(response.status, 404, path);
    const body = await response.json();
    assert.equal(body.code, "PAYMENTS_DISABLED", path);
  }
});

test("Free edition CSP excludes PayPal origins", async () => {
  const response = await applySecurityHeaders(
    new Response("<!doctype html><html><head></head><body>OceanHub</body></html>", {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    }),
    null,
    { FEATURE_PAYMENTS_ENABLED: "false" }
  );
  const csp = response.headers.get("Content-Security-Policy") || "";
  assert.doesNotMatch(csp, /paypal/i);
  const html = await response.text();
  assert.match(html, /ocean-no-payments-edition/);
  assert.match(html, /ocean-hub-liquid-glass-v18/);
  assert.match(html, /HIGH-REFRACTION MATERIAL PASS/);
});

test("Payments edition receives the same premium Ocean Glass system", async () => {
  const response = await applySecurityHeaders(
    new Response("<!doctype html><html><head></head><body>OceanHub</body></html>", {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    }),
    null,
    { FEATURE_PAYMENTS_ENABLED: "true" }
  );
  const html = await response.text();
  assert.match(html, /ocean-hub-liquid-glass-v18/);
  assert.match(html, /HIGH-REFRACTION MATERIAL PASS/);
  assert.doesNotMatch(html, /ocean-no-payments-edition/);
});
