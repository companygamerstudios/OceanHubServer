const PAYMENT_PATHS = new Set([
  "/shop", "/pay", "/dlc", "/shop/create-checkout", "/paypal/capture",
  "/paypal/webhook", "/shop/success", "/shop/cancel", "/suscribirse",
  "/pay-subscription", "/renovar-suscripcion", "/cancelar-renovacion",
  "/comprar-pack", "/solicitar-retiro", "/sell", "/admin/compras",
  "/admin/ingresos", "/admin/sellers", "/admin/resellers",
  "/admin/resellers/summary", "/admin/hacer-reseller", "/admin/asignar-claves",
  "/ocean/market"
]);

export function isPaymentsEnabled(env) {
  return String(env?.FEATURE_PAYMENTS_ENABLED || "").trim().toLowerCase() === "true";
}

export function isPaymentRelatedPath(pathname) {
  const path = String(pathname || "").split("?")[0];
  return PAYMENT_PATHS.has(path) ||
    path.startsWith("/invoice/") ||
    path.startsWith("/paypal/") ||
    path.startsWith("/ocean/sellers/");
}

export function injectNoPaymentsUi(html) {
  if (typeof html !== "string" || !html.toLowerCase().includes("<html")) return html;
  if (html.includes("data-ocean-no-payments-edition")) return html;
  const policy = [
    '<style id="ocean-no-payments-edition">',
    'a[href="/shop"],a[href^="/shop?"],a[href="/pay"],a[href="/dlc"],',
    'a[href="/suscribirse"],a[href="/sell"],a[href="/ocean/market"],',
    'a[href^="/invoice/"],a[href^="/paypal/"],a[href="/comprar-pack"],',
    'a[href="/solicitar-retiro"],a[href="/admin/compras"],a[href="/admin/ingresos"],',
    'a[href="/admin/sellers"],a[href="/admin/resellers"],a[href^="/admin/resellers/"],a[href="/admin/hacer-reseller"],a[href="/admin/asignar-claves"],a[href^="/ocean/sellers/"],.product-card,.payment-card,.pricing-card,.shop-card,.subscription-card,.checkout-card{display:none!important}',
    '</style>',
    '<script data-ocean-no-payments-edition>(function(){',
    'var paths=["/shop","/pay","/dlc","/suscribirse","/sell","/ocean/market","/comprar-pack","/solicitar-retiro","/admin/compras","/admin/ingresos","/admin/sellers","/admin/resellers","/admin/hacer-reseller","/admin/asignar-claves"];',
    'function hidePaymentLinks(){document.querySelectorAll("a[href]").forEach(function(a){var href=a.getAttribute("href")||"";if(paths.indexOf(href.split("?")[0])!==-1||href.indexOf("/invoice/")===0||href.indexOf("/paypal/")===0){var item=a.closest("li")||a;item.hidden=true;item.setAttribute("aria-hidden","true");}});}',
    'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hidePaymentLinks,{once:true});else hidePaymentLinks();',
    '})();</script>'
  ].join("");
  return /<\/head\s*>/i.test(html)
    ? html.replace(/<\/head\s*>/i, policy + "</head>")
    : html + policy;
}
