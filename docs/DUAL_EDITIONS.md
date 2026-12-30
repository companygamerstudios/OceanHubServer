# OceanHub editions: Payments and Free

OceanHub is shipped as two isolated Cloudflare Workers built from the same application source.

| Edition | Worker | Feature flag | User-facing behavior |
|---|---|---|---|
| Payments | \`oceanhud\` | \`FEATURE_PAYMENTS_ENABLED=true\` | Shop, DLC purchases, subscriptions and PayPal checkout routes |
| Free | \`oceanhub-free\` | \`FEATURE_PAYMENTS_ENABLED=false\` | No shop, payment, subscription, reseller payout or invoice entry points |

## Safety guarantees

- The feature flag is opt-in. Missing or unexpected values disable payment features.
- The Free Worker rejects payment-related routes on the server with HTTP 404 and \`PAYMENTS_DISABLED\`; hiding links is not the security boundary.
- The Free profile omits purchase/subscription panels and monetary referral commissions.
- The Free edition removes PayPal origins from its Content Security Policy and does not require PayPal secrets.
- Both editions use the same application code and the same \`STATS\` KV namespace so existing accounts and profile data remain shared. This is intentional; do not point either edition at a different production namespace without a migration plan.
- Both editions must be deployed and monitored independently. A deployment of one Worker does not update the other.

## Deploy commands

After Cloudflare credentials and secrets are present in the connected environment:

- Payments: \`npm run deploy:production:payments\`
- Free: \`npm run deploy:production:free\`

The Free config expects the workers.dev hostname \`https://oceanhub-free.yoelenmanuelzorrilla.workers.dev\`. Confirm that this hostname is enabled for the account before deploying; configure OAuth redirect URLs and external callbacks to match that hostname. Do not point the Free edition's \`BASE_URL\` at the Payments hostname.

## Release checklist

1. Run \`npm run check:syntax\` and \`npm test\`.
2. Run each preflight separately.
3. Confirm both Workers have the intended \`FEATURE_PAYMENTS_ENABLED\` value and share the intended production \`STATS\` namespace.
4. Verify the Free edition returns 404 for \`/shop\`, \`/pay\`, \`/paypal/capture\`, \`/shop/create-checkout\`, \`/suscribirse\`, \`/comprar-pack\`, and \`/solicitar-retiro\`, including POST requests.
5. Verify the Payments edition completes PayPal Sandbox end-to-end before enabling Live credentials.
6. Test login, OAuth, profile, account export, social, Air Flow and mobile layouts on both hostnames.
7. Confirm legal pages match the selected edition.
8. Keep deployment and rollback decisions separate for the two Workers.

## Manual account work

The repository cannot create Cloudflare secrets, enable a workers.dev hostname, or update Google/Discord OAuth allowlists. Configure the Free Worker secrets listed in \`wrangler.production_free_v18.jsonc\` in Cloudflare, then add the Free hostname to each OAuth provider's allowed callback URLs. Never paste secret values into GitHub or chat.


## Visual identity shared by both editions

Both editions use the same **OceanHub Ocean Glass** design system. The Worker injects the global glass theme into HTML responses, so the website and the hosted WebView experience in the Android app share the same visual system. The app's local launch fallback uses matching Ocean Glass materials.

The design system includes layered translucent surfaces, subtle specular highlights, cool ocean gradients, depth shadows, responsive navigation and controls, daylight appearance, reduced-motion and reduced-transparency fallbacks, and stronger focus/contrast states. Payments and Free must not diverge visually.

See [Ocean Glass design system](OCEAN_GLASS_IOS_DESIGN_SYSTEM.md) for the component and accessibility rules.
