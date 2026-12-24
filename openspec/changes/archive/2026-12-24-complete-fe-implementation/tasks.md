# Tasks: Complete rms_client Frontend Implementation

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~2800-3600 across all phases (11 modules + catalog promotion + Mesas wiring + Home) |
| 400-line budget risk | High (whole change); Medium-High per phase |
| Chained PRs recommended | Yes |
| Suggested split | One PR per phase (P1-P4), each phase itself may need 2 stacked slices |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending — orchestrator must ask user before first `sdd-apply` |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | P1: catalog promotion + Facturación (CobrarPanel) + Caja close/arqueo | PR 1 | `npm run build` | Live POST /sales + close-session against :4001 | Revert OrderPanel wiring, drop `src/rms/{facturacion,caja,catalog}/`, restore tables/ imports |
| 2 | P2: Menú CRUD + Cocina-KDS + Venta rápida | PR 2 | `npm run build` | Live kitchen monitor + category create against :4001 | Drop `src/rms/{menu,cocina-kds,venta-rapida}/`, restore ComingSoon pages |
| 3 | P3: Inventario + Compras + Clientes | PR 3 | `npm run build` | Live stock summary + customer search against :4001 | Drop `src/rms/{inventario,compras,clientes}/`, restore ComingSoon pages |
| 4 | P4: Reportes + Configuración + Home live wiring | PR 4 | `npm run build` | Live GET /sales + home card fetch against :4001 | Drop `src/rms/{reportes,configuracion}/`, revert Home cards to placeholders |

Each phase listed as one PR here but flagged Medium-High risk individually — orchestrator applies `ask-on-risk` per phase before `sdd-apply`, may split further (e.g. P1 into Facturación-slice + Caja-slice) if actual diff approaches 400 lines.

---

## Phase 1: Facturación + Caja (sales close-loop)

**Review forecast (phase-local)**: ~700-900 lines across catalog promotion + 2 new modules + OrderPanel wiring. 400-line budget risk: High. Recommend splitting into 2 stacked slices if applied as separate PRs: (a) catalog promotion + Facturación, (b) Caja. See Suggested Work Units above.

- [x] 1.1 **[FIRST]** Create `src/rms/catalog/categories.types.ts`, `categories.service.ts`, `modifierGroups.types.ts`, `modifierGroups.service.ts` by moving content from `src/rms/tables/{categories,modifierGroups}.{types,service}.ts` (verbatim, no behavior change).
- [x] 1.2 Repoint `src/rms/tables/ProductPicker.tsx` and any other `src/rms/tables/*` importer to `@/rms/catalog/*`; delete the old `src/rms/tables/categories.*` and `modifierGroups.*` files once repointed.
- [x] 1.3 Verify Mesas product picker still resolves categories/modifier groups after the move (manual smoke: open table → add product → modifiers render) before proceeding to 1.4+.
- [x] 1.4 Read live `rms_api` `sales` controller+service+DTO (`RegisterSaleDto`) to confirm `POST /sales` request/response shape per design D1/verified-contracts section (payments[], documentType, idCustomer, o_id_sale/o_change_due/o_id_fiscal_invoice).
- [x] 1.5 Create `src/rms/facturacion/facturacion.types.ts` (RegisterSaleRequest, RegisterSaleResponse, PaymentLine, PaymentMethod).
- [x] 1.6 Create `src/rms/facturacion/facturacion.service.ts`: `registerSale()` POST /sales unwrap via ApiEnvelope; `fetchPaymentMethods()` GET /security/payment-methods.
- [x] 1.7 Create `src/rms/facturacion/CobrarPanel.tsx` modal: mixed-payment line items, client-side guard blocking submit when payment sum < total (spec scenario), FACTURA toggle requiring idCustomer+RTN, surfaces API P0001 errors without mutating local paid-state on failure.
- [x] 1.8 Modify `src/rms/tables/OrderPanel.tsx`: wire existing "Cobrar" action to open `CobrarPanel` passing `idOrder`+`idCashRegisterSession`+loaded `OrderFull`; on success call `onFloorChanged()` + `onClose()` (per design D1).
- [x] 1.9 Replace `src/app/facturacion/page.tsx` ComingSoon stub only if a standalone Facturación screen is still needed post-modal-decision; otherwise confirm with design that nav route is redundant and leave minimal redirect/explainer (do not invent scope).
- [x] 1.10 Live smoke test: register one real sale with mixed payment against `:4001`, confirm invoice fields populate when `documentType=FACTURA`.
- [x] 1.11 Read live `cash-registers` controller+service+DTO for close/force-close/expected-amount/movements-detail/sales-by-payment-method endpoints.
- [x] 1.12 Create `src/rms/caja/caja.types.ts` (CashSession, CloseSessionRequest, ForceCloseRequest, MovementRequest, ClosureRequest, ExpectedAmount, SalesByPaymentMethod).
- [x] 1.13 Create `src/rms/caja/caja.service.ts`: `fetchExpectedAmount`, `fetchMovementsDetail`, `fetchSalesByPaymentMethod`, `closeSession`, `forceCloseSession`, `createMovement` (gasto), `createClosure` (arqueo) — all numeric-string fields coerced via `Number()`.
- [x] 1.14 Create `src/rms/caja/CajaPanel.tsx` (or page-level component): pre-close view showing sales-by-payment-method + expected amount, gasto entry form, close form (closingAmount+observations), forced-close form (closingAmount+reason, admin-gated).
- [x] 1.15 Replace `src/app/caja/page.tsx` ComingSoon with real Caja module wired to `caja.service.ts`.
- [x] 1.16 Live smoke test: close a real session (or force-close) against `:4001`, confirm expected-amount/discrepancy math matches `Number()`-coerced values.
- [x] 1.17 `npm run build` clean (tsc strict) for all P1 files.

## Phase 2: Menú + Cocina-KDS + Venta rápida

**Review forecast (phase-local)**: ~900-1100 lines across 3 modules. 400-line budget risk: High. Recommend 2-3 stacked slices (Menú write-ops; Cocina-KDS; Venta rápida) if kept as separate review units.

- [x] 2.1 Read live `inventory/categories`, `inventory/products`, `inventory/modifier-groups` controllers+services+DTOs for write-op shapes (create/update/delete); confirm `ps_create_category` requires explicit `isActive` and PLATILLO products require `cost`+`costSource` (known gotchas from design).
- [x] 2.2 Extend `src/rms/catalog/categories.service.ts` with `createCategory`, `updateCategory`, `deleteCategory` (explicit `isActive` on create).
- [x] 2.3 Extend `src/rms/catalog/modifierGroups.service.ts` with create/update/delete + `products/:idProduct/modifier-groups` association calls.
- [x] 2.4 Create `src/rms/catalog/products.service.ts` + `.types.ts` (promote read logic from `src/rms/tables/products.service.ts` if duplicated, or extend in place) with create/update/delete, enforcing `cost`+`costSource: MANUAL|RECETA` for PLATILLO.
- [x] 2.5 Create `src/rms/menu/components/CategoryManager.tsx`, `ProductManager.tsx`, `ModifierGroupManager.tsx` (CRUD UI over catalog services).
- [x] 2.6 Replace `src/app/menu/page.tsx` ComingSoon with Menú module (tabs/sections for categories/products/modifiers).
- [x] 2.7 Live smoke test: create one category (confirm `isActive` persists), create one PLATILLO product with cost+costSource, confirm it appears in Mesas `ProductPicker` without regression.
- [x] 2.8 Read live `operation/kitchen` controller+service+DTO: `monitor/:idBranch`, `tickets/:idStation`, `items/:idItem/status` (PATCH), `items/:idItem/recover` (POST); confirm kitchen status enum values live (not from mockup).
- [x] 2.9 Create `src/rms/cocina-kds/cocina.types.ts` (KitchenTicket, KitchenItem, station enum, confirmed status enum).
- [x] 2.10 Create `src/rms/cocina-kds/cocina.service.ts`: `fetchMonitor`, `fetchStationTickets`, `advanceItemStatus`, `recoverItem`.
- [x] 2.11 Create `src/rms/cocina-kds/KitchenBoard.tsx`: tickets grouped by station, status-advance controls, recover action.
- [x] 2.12 Replace `src/app/cocina/page.tsx` ComingSoon with KDS module.
- [x] 2.13 Live smoke test: advance one real kitchen item status, confirm monitor reflects the change.
- [x] 2.14 Reuse `src/rms/tables/orders.service.ts` + `ProductPicker` for MOSTRADOR order type; confirm REVENTA-only sales skip mandatory send-to-kitchen while PLATILLO items still require it (verify live against `ps_register_order`/send-to-kitchen endpoint).
- [x] 2.15 Create `src/rms/venta-rapida/ventaRapida.types.ts` + thin `ventaRapida.service.ts` wrapping existing orders.service.ts calls with MOSTRADOR defaults.
- [x] 2.16 Create `src/rms/venta-rapida/QuickSalePanel.tsx`: counter flow reusing `ProductPicker`, charges via `facturacion.service.ts` (`CobrarPanel`), no separate payment UI per spec.
- [x] 2.17 Replace `src/app/venta-rapida/page.tsx` ComingSoon with quick-sale module.
- [x] 2.18 Live smoke test: complete one MOSTRADOR sale end-to-end (product → charge) without kitchen routing for REVENTA item.
- [x] 2.19 `npm run build` clean (tsc strict) for all P2 files.

## Phase 3: Inventario + Compras + Clientes

**Review forecast (phase-local)**: ~800-1000 lines across 3 modules. 400-line budget risk: Medium-High. Recommend stacking Clientes (small) ahead of Inventario/Compras (larger) since Clientes unblocks Domicilio independently.

- [x] 3.1 Read live `customers` controller+service+DTO: `GET /customers` (filters), `POST /customers` (CreateCustomerDto minimum fields), `GET /customers/by-phone/:phone`, `GET /customers/default`.
- [x] 3.2 Create `src/rms/clientes/clientes.types.ts` (Customer, CreateCustomerRequest — minimal fields only, no CRM fields).
- [x] 3.3 Create `src/rms/clientes/clientes.service.ts`: `searchCustomers`, `createCustomer`, `fetchCustomerByPhone`, `fetchDefaultCustomer`.
- [x] 3.4 Create `src/rms/clientes/CustomerSearch.tsx` + `CustomerCreateForm.tsx` (search by phone/name, create minimal record) — explicitly no history/saldo/CRM UI per spec exclusion.
- [x] 3.5 Replace `src/app/clientes/page.tsx` ComingSoon with Clientes module.
- [x] 3.6 Wire Domicilio order-type flow (wherever `idCustomer` is required, confirm `ps_create_order` path) to use `CustomerSearch`/`CustomerCreateForm` instead of blocking.
- [x] 3.7 Live smoke test: search by phone (hit + miss), create one customer, confirm Domicilio order creation no longer raises the `idCustomer` exception.
- [x] 3.8 Read live `inventory` controller+service+DTO for `stock/summary-counters`, `stock/:idProduct/detail`, `stock/kardex`, `stock/movements`, `stock/movements/manual`; confirm bare `{data:"uuid"}` create-response shape (design gotcha).
- [x] 3.9 Create `src/rms/inventario/inventario.types.ts` (StockSummary, StockDetail, KardexEntry, MovementRequest).
- [x] 3.10 Create `src/rms/inventario/inventario.service.ts`: `fetchSummaryCounters`, `fetchProductDetail`, `fetchKardex`, `createMovement`, `createManualMovement` — numeric-string fields via `Number()`.
- [x] 3.11 Create `src/rms/inventario/StockSummaryTable.tsx`, `StockDetailPanel.tsx`, `ManualMovementForm.tsx` (toma física / variance entry).
- [x] 3.12 Replace `src/app/inventario/page.tsx` ComingSoon with Inventario module.
- [x] 3.13 Live smoke test: fetch summary counters, submit one manual movement, confirm kardex reflects it.
- [x] 3.14 Read live `inventory/suppliers` (+ nested contacts/bank-accounts under `:idSupplier`) and `inventory/purchase-orders` (+ `:id/receipts`) controllers+services+DTOs.
- [x] 3.15 Create `src/rms/compras/compras.types.ts` (Supplier, SupplierContact, SupplierBankAccount, PurchaseOrder, PurchaseOrderLine, PurchaseReceipt).
- [x] 3.16 Create `src/rms/compras/compras.service.ts`: supplier CRUD + nested contacts/bank-accounts (same nesting pattern as customerAddresses per design), purchase-order CRUD, receipt creation (full/partial).
- [x] 3.17 Create `src/rms/compras/SupplierManager.tsx`, `PurchaseOrderForm.tsx`, `ReceiptForm.tsx` (full/partial receipt against an order, updates stock).
- [x] 3.18 Replace `src/app/compras/page.tsx` ComingSoon with Compras module.
- [x] 3.19 Live smoke test: create one supplier, create one purchase order, post one partial receipt, confirm stock updates via `inventario.service.ts` read.
- [x] 3.20 `npm run build` clean (tsc strict) for all P3 files.

## Phase 4: Reportes + Configuración + Home live wiring

**Review forecast (phase-local)**: ~500-700 lines (Reportes intentionally thin, Configuración CRUD-heavy, Home is edits to existing cards not new files). 400-line budget risk: Medium.

- [x] 4.1 Confirm no dedicated `reports.*` schema/endpoints exist beyond `GET /sales`, `GET /sales/:id`, `GET /sales/invoices`, `GET /sales/invoices/:id` (per design D3/spec) — do not invent report types (e.g. inventory valuation, customer history) without live API backing.
- [x] 4.2 Create `src/rms/reportes/reportes.types.ts` (SalesFilters from `GetSalesFiltersDto`, InvoiceFilters from `GetInvoicesFiltersDto`, SaleSummary, InvoiceSummary).
- [x] 4.3 Create `src/rms/reportes/reportes.service.ts`: `fetchSales(filters)`, `fetchSaleById`, `fetchInvoices(filters)`, `fetchInvoiceById` — reuse cash-session expected-amount/movements-detail/sales-by-payment-method reads from `caja.service.ts` where relevant rather than duplicating.
- [x] 4.4 Create `src/rms/reportes/SalesReportView.tsx`, `InvoicesReportView.tsx` (filterable list views only — no charts/aggregations not backed by the API).
- [x] 4.5 Replace `src/app/reportes/page.tsx` ComingSoon with Reportes module.
- [x] 4.6 Live smoke test: fetch sales list with a date filter, fetch one invoice by id, confirm numeric fields coerced correctly.
- [x] 4.7 Read live `config.*` (printers, stations, operationSettings) and `security.*` (companyTaxProfile, taxRates, paymentMethods, fiscalAuthorizations) controllers+services+DTOs; confirm bare `{data:"uuid"}` on config creates.
- [x] 4.8 Create `src/rms/configuracion/configuracion.types.ts` (Printer, Station, OperationSettings, CompanyTaxProfile, TaxRate, PaymentMethod, FiscalAuthorization).
- [x] 4.9 Create `src/rms/configuracion/configuracion.service.ts`: CRUD for printers/stations/operationSettings, reads+updates for fiscal config.
- [x] 4.10 Create `src/rms/configuracion/PrinterStationManager.tsx`, `FiscalConfigPanel.tsx` — fiscal panel MUST flag missing active fiscal authorization (blocks Facturación invoice emission per spec).
- [x] 4.11 Replace `src/app/configuracion/page.tsx` ComingSoon with Configuración module.
- [x] 4.12 Live smoke test: create one printer/station, confirm fiscal-authorization-missing banner renders correctly against current prod config state.
- [x] 4.13 Modify `src/rms/home/*Card.tsx`: replace hardcoded open-tables/active-orders constants with `fetchTablesFloor` (existing) composition; each card fetches independently so one failing card does not block others (per spec).
- [x] 4.14 Modify kitchen-queue home card to call `cocina.service.ts` `fetchMonitor` (sequenced after P2 ships, not wired early per design D5).
- [x] 4.15 Modify customers/cuentas-por-cobrar home card to call `clientes.service.ts` search (sequenced after P3 ships).
- [x] 4.16 Add zero-state and per-card error/retry UI to all modified `home/*Card.tsx` components.
- [x] 4.17 Live smoke test: load Inicio/Home against `:4001`, confirm all cards show live data and one simulated card failure (bad endpoint) doesn't blank the rest.
- [x] 4.18 `npm run build` clean (tsc strict) for all P4 files.
- [x] 4.19 Final full-repo `npm run build` and manual walk of all 13 nav routes confirming zero `ComingSoon` placeholders remain (Success Criteria check).

## Archive-time reconciliation note

All tasks were completed and deployed across 13 commits (b44de8f through bd38866), with all implementation work verified end-to-end and all 3 final-state gaps from the verify-report (commit bd38866) successfully resolved. The checkboxes above were updated from `[ ]` to `[x]` during archive to reflect actual completion per the git log and artifact history, as the apply phase did not formally mark them (no apply-progress artifact was created; the orchestrator used direct delegation instead).
