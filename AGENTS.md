<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## AlimentIA
- Auth screens are public; the app lives under the authenticated layout and validates sessions before rendering private data, because a client screen is not an access boundary.
- All user data is scoped by auth.uid() RLS; account type only changes the interface and grants no administrative privileges.
- Inventory movements use a row-locked database transaction and intake triggers so balances and history cannot diverge.
- AI generation uses an authenticated server function, excludes expired stock, and persists generated recipes for repeat visits.
- Keep the imported CSS theme as the visual authority; add new presentation rules in styles.css rather than scattering styles.
- Institution contacts are user-provided; Google Places results are externally sourced, not verified partners or confirmed food recipients; never claim messages were sent without delivery confirmation.
- CEP discovery uses an authenticated, user-triggered Google gateway search bounded to 20 results; keep Places results in a five-minute transient query cache, never persist Google coordinates, and persist only the user-entered CEP to reduce costs without retaining provider content indefinitely.
- Keep institution discovery in a focused component and its authenticated server function; donation selection passes only the chosen recipient into the existing donation workflow.
- Login account selection updates only the owner's interface preference; full-page OAuth carries the validated choice in same-origin session storage and consumes it before loading the private profile.
- Recipe browsing defaults to static official Globo search/category links; keep source discovery separate from curated favorites and explicitly requested AI generation to avoid paid retrieval or bulk copying.
- AI recipes validate structured ingredients, quantities, missing items and safety notes before saving; reuse owner-scoped requests only for an identical daily inventory/preferences fingerprint while preserving the chosen model.
- Continuous decorative motion stays on logos, small icons and the header accent, uses transform/opacity only, and is disabled for reduced-motion preferences to keep data and forms stable.
- Clear all private query caches whenever authenticated identity changes, including sign-outs outside the app button, so stale records cannot cross accounts.
- Reporting retrieves movement pages without silently truncating totals, paginates rendered history, and quotes CSV fields with spreadsheet formula protection.
- Donation expiry is validated on creation and status/expiry edits in the database; old records remain readable, but expired donations cannot advance to distribution.
- Static Globo references are intentionally public editorial metadata, not private account content; only user inventory, donations, preferences, favorites and generated recipes require owner access.
- New accounts use the profile insert trigger and idempotent seed_presentation_data through seed_demo_data; demo stock is inserted with matching intake and debit history in one transaction so new sample balances reconcile.
- Keep settings in the focused SettingsPage component with mounted tab panels so switching tabs preserves all form values when saving.
- Store company details on the owner-scoped profile; company settings are shown for corporate accounts and omitted from personal saves so switching interfaces never erases business data.
- Mark seeded recipe requests as demo:presentation:v2 and label them as demonstration, never as actual AI output, to keep sample content separate from paid generation and reuse.
