# Proposal: Complete rms_client Frontend Implementation

## Intent

The rms_client shell is live (auth, nav, home, Usuarios y roles, full Mesas y Pedidos/CU-01) but **10 of 13 nav routes are `ComingSoon` placeholders** and Home shows hardcoded data. The backend `rms_api` (`http://154.53.43.252:4001/api/v1`) is deployed and covers CU-01..CU-10; the mockups (65 PNGs) and functional analysis (v2) are the design/behavior source of truth. This change formalizes and completes the **remaining frontend build-out** against that live API so the system becomes operationally usable end-to-end (take a table → send to kitchen → charge → invoice → close cash), not just open-a-table.

## Scope

### In Scope (phased)
- **P1 Sales close-loop**: Facturación (CU-05: pago mixto + emisión de factura, atómico con la venta), Caja completo (CU-06: cerrar/arqueo/gastos/cierre forzado — apertura ya existe). Unblocks Cobrar/Dividir in Mesas.
- **P2 Catalog & kitchen**: Menú (categorías/productos/modificadores — reusa services ya probados en Mesas), Cocina/KDS, Venta rápida.
- **P3 Back-office**: Inventario, Compras, Clientes (desbloquea pedidos a Domicilio que exigen `idCustomer`).
- **P4 Insight & config**: Reportes, Configuración, y cablear Inicio/Home a datos reales.

### Out of Scope
- Backend/`rms_api` changes, DB schema, VPS deploy, CI setup.
- Seeding catalog/permissions data (empty in prod — affects testability, not FE code).
- New test runner / automated test suite (none configured; `strict_tdd: false`).
- CU use cases with no live API support; re-architecting existing modules.

## Capabilities

### New Capabilities
- `facturacion`: CU-05 charge with mixed payment + atomic invoice emission.
- `caja`: CU-06 close/arqueo/expenses/forced-close over existing cash session.
- `menu`: category/product/modifier management UI (reuses tables catalog services).
- `cocina-kds`: kitchen display, order ticket states by station.
- `venta-rapida`: quick-sale counter flow.
- `inventario`: stock catalog/levels management.
- `compras`: purchases flow.
- `clientes`: customer search/create (unblocks delivery orders).
- `reportes`: operational/sales reports.
- `configuracion`: system/branch configuration.

### Modified Capabilities
- `home`: wire Inicio live-ops cards to real API instead of hardcoded placeholders.

## Approach

Follow established convention: thin `src/app/<route>/page.tsx`, logic in `src/rms/<module>/{*.types.ts,*.service.ts,components}`, `@/*` alias, strict TS, zustand for shared state. Each module: verify exact API contract by reading rms_api controller+service+DTO (never assume response shape — `operation.*`/`cash_registers.*` wrap `{data:{id}}`, `inventory.*`/`config.*` return bare `{data:"uuid"}`), `Number()` numeric-as-string fields, match the mockup screen. Phase order driven by dependency: close the sales loop first so Mesas Cobrar/Dividir unblock, then catalog/kitchen, then back-office, then insight/config.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/app/{facturacion,caja,menu,cocina,venta-rapida,inventario,compras,clientes,reportes,configuracion}/page.tsx` | Modified | Replace ComingSoon with real module |
| `src/rms/{facturacion,caja,menu,cocina,venta-rapida,inventario,compras,clientes,reportes,configuracion}/` | New | types/service/components per module |
| `src/rms/home/*Card.tsx` | Modified | Swap hardcoded values for API data |
| `src/rms/tables/` | Modified | Re-enable Cobrar/Dividir once Facturación/Caja exist |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| API contract drift vs assumptions | High | Read controller+service+DTO live before each module; one live test |
| Empty prod catalog hides UI states | High | Design/verify empty + populated states; bootstrap minimal data per phase |
| Atomic charge+invoice (CU-05) partial failure | Med | Lean on single API transaction; FE surfaces failure, no local reconciliation |
| Scope sprawl across 11 modules | Med | Strict phasing; each phase is an autonomous, shippable slice |

## Rollback Plan

Each module is additive (new `src/rms/<module>/` + one `page.tsx` swap). Revert = restore the `ComingSoon` page and drop the module folder; no shared state or API mutation persists. Per-phase branches/PRs keep rollback scoped.

## Dependencies

- Live `rms_api` endpoints per module (verified at build time).
- Mockups `Resources/RMS – Layouts del sistema-png/` + `Análisis Funcional (v2).docx` (CU-05/06 critical for P1).
- Minimal seeded data per phase for live verification.

## Success Criteria

- [ ] No `ComingSoon` placeholders remain on the 13 nav routes.
- [ ] Mesas full loop works: open → send to kitchen → Cobrar (mixed pay) → invoice → close cash.
- [ ] Inicio/Home reads live API data.
- [ ] Each module `npm run build` clean (tsc strict) and verified against one live API call.
- [ ] Menú manages categories/products/modifiers consumed by Mesas ProductPicker.

## Proposal question round

Interactive mode: these shape phasing/scope before spec. User may answer, skip, or correct.
1. Phase order — is **Facturación+Caja first** (close sales loop, unblock Cobrar) correct, or is a demoable module (Menú/Cocina) higher priority?
2. CU-05 scope — mixed payment only, or also propinas/descuentos/anulación de factura in this slice?
3. Clientes — minimal search/create to unblock delivery, or full CRM (history, saldo/cuentas por cobrar)?
4. Reportes — which specific reports matter first, and do the API endpoints exist, or is this the thinnest slice?
5. Delivery — one PR per phase (ask-on-risk, 400-line budget), or finer per-module slices?
