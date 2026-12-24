# Design: Complete rms_client Frontend Implementation

## Technical Approach

Extend the proven architecture from #634 verbatim — thin `src/app/<route>/page.tsx` + `src/rms/<module>/{*.types.ts,*.service.ts,*Tab.tsx|components}`, `@/*` alias, strict TS, local component state + service calls, zustand only for auth. No new state library, no data-fetch library. Every module adds a folder and swaps one `ComingSoon` page. Services follow the exact `orders.service.ts`/`cashRegisters.service.ts` pattern: `apiClient` call → read `data.data` off the uniform `ApiEnvelope<T>` → local `unwrap()` throwing `Error(message)`. Phase order = dependency order (P1 closes the sales loop → unblocks Mesas Cobrar/Dividir).

API verified live (controller+route+DTO read, not guessed). The envelope is uniform `{success,status,data,message}` via `ok()`; the #634 "bare string vs `{id}`" gotcha is the **inner** `data` shape — documented per module below. `RETURNS TABLE` fields arrive as string (`Number()` before math/`.toFixed()`); `RETURNS json` fields are already typed.

## Architecture Decisions

| # | Decision | Choice | Rejected | Rationale |
|---|----------|--------|----------|-----------|
| D1 | Cobrar integration point | OrderPanel opens a **modal** `<CobrarPanel>` from `src/rms/facturacion/`, passing `idOrder` + `idCashRegisterSession` (from the Mesas session gate) + the loaded `OrderFull`; on success calls `onFloorChanged()`+`onClose()` | Navigate to `/facturacion?order=` screen | Keeps Mesas the single flow owner; register-sale is one atomic POST, no multi-screen state. Matches existing in-OrderPanel modal pattern (ProductPicker, send-confirm) |
| D2 | Catalog services for Menú | **Promote** `categories`, `modifierGroups`, `products` services/types from `src/rms/tables/` to `src/rms/catalog/` (shared); Mesas + Menú both import from there | Menú keeps a parallel copy; or leave in `tables/` and cross-import | One source of truth — Menú writes the same catalog Mesas reads. Parallel copies drift. `tables/` already proved the read paths; Menú adds the write paths (create/update/delete) to the same files |
| D3 | Reportes scope | Thin slice over **existing** read endpoints only: `GET /sales` (filters), session `expected-amount`/`movements-detail`/`sales-by-payment-method`. No `reports.*` module exists in rms_api (reports schema has 0 tables) | Build rich reports | Honor "scoped to what rms_api exposes". Reportes = sales list + per-session cash summary, nothing invented |
| D4 | Clientes scope | Minimal: `GET /customers` (search), `POST /customers` (create), `GET /customers/by-phone/:phone`. No edit/delete/addresses/CRM | Full CRM | P3 goal is only to unblock Domicilio (`idCustomer`). Matches Usuarios' deliberately-trimmed CRUD |
| D5 | Home live data | Replace hardcoded `*Card.tsx` consts with service calls reusing existing services (`fetchTablesFloor`, `GET /operation/kitchen/monitor/:idBranch`, `GET /customers`) | New aggregate endpoint | No aggregate endpoint exists; compose from endpoints already built. Additive swap per card |

## Data Flow

```
Mesas OrderPanel (session-gated) ──Cobrar──▶ CobrarPanel modal
  idOrder, idSession, OrderFull        │ POST /sales {payments[], documentType}
                                       ▼
                         ApiEnvelope<RegisterSaleRow>  (o_change_due, o_invoice_number)
                                       │ success
         onFloorChanged()+onClose() ◀──┘   table freed, order SALDADA

Caja page ─▶ GET sessions/active/:idCR ─▶ expected-amount / movements-detail
          ─▶ POST movements (gasto) / POST sessions/:id/close | force-close | POST closures
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/rms/catalog/{categories,modifierGroups,products}.{types,service}.ts` | Create (move) | Promoted from `tables/`; add write ops |
| `src/rms/tables/*` imports | Modify | Repoint catalog imports to `@/rms/catalog` |
| `src/rms/facturacion/{facturacion.types,facturacion.service}.ts, CobrarPanel.tsx, SplitPanel.tsx` | Create | CU-05 register-sale + payment-method picker |
| `src/rms/facturacion/paymentMethods.service.ts` | Create | `GET /security/payment-methods` |
| `src/rms/tables/OrderPanel.tsx` | Modify | Wire Cobrar/Dividir to open CobrarPanel/SplitPanel (D1) |
| `src/rms/caja/{caja.types,caja.service}.ts, CajaPanel.tsx, CloseSessionModal.tsx, ExpenseModal.tsx` | Create | CU-06 close/arqueo/expenses/force-close |
| `src/rms/menu/{MenuPage.tsx, CategoriesTab,ProductsTab,ModifiersTab}.tsx` | Create | CRUD over `src/rms/catalog` services |
| `src/rms/cocina/{cocina.types,cocina.service}.ts, KdsBoard.tsx` | Create | `GET kitchen/monitor|tickets`, `PATCH items/:id/status` |
| `src/rms/venta-rapida/*` | Create | Quick-sale: create LLEVAR order → add items → Cobrar (reuse facturacion) |
| `src/rms/inventario/{inventario.types,service}.ts, StockTab.tsx` | Create | `GET /inventory/stock/*`, manual movements |
| `src/rms/compras/*` | Create | `GET/POST /inventory/purchase-orders` + suppliers |
| `src/rms/clientes/{clientes.types,service}.ts, ClientesPanel.tsx` | Create | Search/create (D4); reused by Mesas Domicilio |
| `src/rms/reportes/{reportes.types,service}.ts, ReportesPanel.tsx` | Create | Sales list + session cash summary (D3) |
| `src/rms/configuracion/*` | Create | `GET/PATCH /config/*`, stations/printers read |
| `src/rms/home/*Card.tsx` | Modify | Live data (D5) |
| `src/app/{facturacion,caja,menu,cocina,venta-rapida,inventario,compras,clientes,reportes,configuracion}/page.tsx` | Modify | Swap ComingSoon for module panel |

## Interfaces / Contracts (verified live)

```ts
// POST /sales  (operation-family wrap: inner data = RETURNS TABLE row)
interface RegisterSalePayload { idOrder:string; idCashRegisterSession:string;
  payments:{idPaymentMethod:string;amount:number;amountTendered?:number;reference?:string}[];
  documentType?:"TICKET"|"FACTURA"; idCustomer?:string; itemIds?:string[]; discount?:number; tipAmount?:number; }
// response data: { o_id_sale; o_sales_code; o_change_due; o_id_fiscal_invoice|null; o_invoice_number|null }
// idUser comes from JWT (not body). FACTURA requires idCustomer with valid RTN (API-enforced, surface P0001).

// Caja — POST /cash-registers/sessions/:id/close {closingAmount, observations?}
//        POST .../:id/force-close {closingAmount, reason}   (admin, JWT)
//        GET  .../:id/expected-amount | /movements-detail | /sales-by-payment-method
//        POST /cash-registers/movements {type:'GASTO',amount,...}  (gasto)
//        POST /cash-registers/closures (arqueo)
// GET expected-amount is RETURNS TABLE → Number() the amounts.

// Clientes — GET /customers?name=&phone= ; POST /customers {firstName,firstSurname,phone,address,...}
// Menú — reuse /inventory/categories, /inventory/products (needs cost + costSource for PLATILLO, #634),
//        /inventory/modifier-groups. ps_create_category needs explicit isActive (#634 bug, send it).
```

## Testing Strategy

| Layer | What | Approach |
|-------|------|----------|
| Build | tsc strict, every module | `npm run build` clean per phase (no test runner; `strict_tdd:false`) |
| Live smoke | 1 real call per module vs `:4001` | Register a sale end-to-end; close a session; list customers — mandatory per #634 |
| Manual UI | empty + populated states | Prod catalog is near-empty — verify both (proposal risk) |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary. Pure client-side HTTP to an existing API.

## Migration / Rollout

No data migration. Phased rollout P1→P4, each phase an autonomous shippable slice. Rollback = restore `ComingSoon` page + drop the module folder; no persisted shared state. Catalog-service promotion (D2) is the only cross-module move — done in P2 before Menú, Mesas imports repointed in the same change.

## Open Questions

- [ ] Dividir cuenta: does `ps_register_sale`'s `itemIds[]` (partial charge) fully cover split-bill, or is a separate split endpoint needed? Verify live before P1 SplitPanel.
- [ ] `payments` reference requirement for non-cash methods is API-enforced (P0001) — confirm exact message to surface in CobrarPanel.
