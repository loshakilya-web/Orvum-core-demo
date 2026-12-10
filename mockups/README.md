# ORVUM module mockups `[Проект] / Mockup`

Isolated design mockups of the five ORVUM packages, five role homes, their modules and the five Deep Dives
(owner's master prompt, 10 Dec 2026). **Nothing here is a working backend, a connected integration or real RBAC.**

Isolation (READ-ONLY elsewhere, test T-07):
- This folder imports nothing from `public/`, `prod-output/`, `src/`, `build-prod.mjs` or `vercel.json`, and nothing there imports it.
- Own router (hash routes), own CSS (every class `mx-` prefixed), own components, own fictional data (`js/data.js`),
  own read layer with role filtering (`js/access.js`).
- Fictional data only: Maison Solaris, Harbor Gallery, Old Town, Atelier Verve, Casa Bellini, Пальто AV-08,
  Виктор (Owner), София (Buyer), Давид (Store manager), Марк (Sales advisor), Клара (Finance), Анна Ковалёва.

Run locally: any static server with this folder as root (`npx serve mockups`), open `/`.
Tests: `node --test mockups/tests/` (data/ACL layer, T-01..T-06) and `node mockups/tests/t07-readonly.mjs` (T-07).
