# Reportes Specification

## Purpose

Operational/sales reporting, scoped strictly to what `rms_api` actually exposes today. There is no dedicated `reports` route module in `rms_api` — only `sales/sales.routes.ts` (`GET /sales` list+filters, `GET /sales/:id`) and `sales/invoices.routes.ts` (`GET /sales/invoices` list+filters, `GET /sales/invoices/:id`) back any reporting surface. This is explicitly a thin slice; no report type is invented beyond these two listing endpoints.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `sales.routes.ts`/`sales.controller.ts`/`sales.dto.ts` (`GetSalesFiltersDto`) and `invoices.routes.ts`/`invoices.controller.ts`/`invoices.dto.ts` (`GetInvoicesFiltersDto`) live before building any report screen — confirm exact filter field names (date range, branch, payment method, status) and whether aggregation (totals/sums) is computed server-side or must be summed client-side from the list response.

#### Scenario: Aggregation location confirmed

- GIVEN a "total sales for the day" figure is needed
- WHEN the live `GET /sales` response is inspected
- THEN the FE MUST use a server-computed total if present, or explicitly compute it client-side from the returned rows if not — never guess which

### Requirement: Sales List Report

The system MUST render a filterable sales list (by date range, branch, status) backed by `GET /sales`, reusing `GetSalesFiltersDto`'s confirmed filter fields.

#### Scenario: Filter by date range

- GIVEN sales exist across multiple days
- WHEN the user filters by a specific date range
- THEN only sales within that range are shown

#### Scenario: No sales in range

- GIVEN a date range with zero sales
- WHEN the filter is applied
- THEN an explicit empty state is shown, not an error

### Requirement: Sale Detail Drilldown

The system MUST allow opening a single sale's detail via `GET /sales/:id` from the list.

#### Scenario: Open sale detail

- GIVEN a sale row in the list
- WHEN the user clicks it
- THEN the sale detail (items, payment lines, invoice reference) is shown

### Requirement: Invoices List Report

The system MUST render a filterable invoices list backed by `GET /sales/invoices`, using `GetInvoicesFiltersDto`'s confirmed filter fields.

#### Scenario: Filter invoices by date range

- GIVEN invoices exist across multiple days
- WHEN filtered by date range
- THEN only matching invoices are shown

### Requirement: Scope Boundary Disclosure

The system MUST NOT present report types with no live API backing (e.g., inventory valuation reports, customer purchase history reports) as available in the UI for this pass.

#### Scenario: No inventory valuation report shown

- GIVEN inventory has no reporting endpoint in `rms_api`
- WHEN the Reportes module is opened
- THEN no inventory valuation report option is listed
