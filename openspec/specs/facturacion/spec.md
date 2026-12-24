# Facturación Specification

## Purpose

CU-05: charge an order with mixed payment and emit an invoice atomically with the sale, closing the Mesas Cobrar flow. Scope for this pass is charge + invoice only.

## Out of Scope (deferred, not dropped)

Propinas (tips), descuentos (discounts), anulación de factura (invoice void) are explicitly deferred to a future slice. UI MUST NOT expose controls for them in this pass.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `sales.routes.ts` (`POST /sales`, `GET /sales/:id`), `sales.controller.ts`, and `sales.dto.ts` (`RegisterSaleDto`) live before coding the service layer — never assume request/response shape by analogy with `operation.*` or `cash_registers.*` envelopes.

#### Scenario: Contract drift detected

- GIVEN the FE service is being written against `RegisterSaleDto`
- WHEN the DTO's live field names differ from what the mockup/proposal implied
- THEN the service MUST use the verified DTO field names, not the assumed ones

### Requirement: Mixed Payment Charge

The system MUST allow charging an open order (`ABIERTA`/`CUENTA_SOLICITADA`) with one or more payment method lines whose sum covers the order total, submitted to `POST /sales`.

#### Scenario: Single payment method covers total

- GIVEN an order with `total` = 350
- WHEN the cashier submits one payment line of 350 in cash
- THEN the sale is registered and the order moves to `PAGADA`

#### Scenario: Split across two payment methods

- GIVEN an order with `total` = 500
- WHEN the cashier submits cash 300 + card 200
- THEN the sale is registered with both payment lines persisted

#### Scenario: Payment sum below total

- GIVEN an order with `total` = 500
- WHEN the submitted payment lines sum to 450
- THEN the FE MUST block submission client-side and surface the shortfall before calling the API

### Requirement: Atomic Invoice Emission

The system MUST request invoice emission as part of the same `POST /sales` transaction (or the immediate follow-up call confirmed live), never as a separate best-effort step that can leave a paid order without a fiscal document.

#### Scenario: Sale succeeds, invoice emitted

- GIVEN a valid mixed-payment charge request
- WHEN the API confirms the sale
- THEN the response MUST include the invoice/fiscal reference and the FE MUST display it to the cashier

#### Scenario: API transaction fails

- GIVEN a charge request that the API rejects (e.g., no active fiscal authorization)
- WHEN the error returns
- THEN the FE MUST surface the exact API error message and MUST NOT mark the order as paid locally

### Requirement: Order Unblocking in Mesas

The system MUST re-enable the Cobrar action in `src/rms/tables/` once this module exists, replacing the current disabled/missing state.

#### Scenario: Cobrar available after facturación ships

- GIVEN an order with status `CUENTA_SOLICITADA`
- WHEN the waiter/cashier opens the order from Mesas
- THEN the Cobrar action is available and opens the facturación flow
