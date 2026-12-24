# Caja Specification

## Purpose

CU-06: complete cash-session lifecycle beyond the existing open-session gate — close, arqueo (cash closure), expense movements (gastos), and forced close. Unblocks Dividir/Cobrar dependent on a closable session.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `cashRegisters/sessions.routes.ts`, `cashMovements.routes.ts`, `cashClosures.routes.ts` plus their controllers/DTOs live before coding — confirm exact envelope shape (`cash_registers.*` wraps `{data:{id_x}}` per prior discovery) and exact field names per endpoint.

#### Scenario: Envelope shape confirmed per endpoint

- GIVEN the service layer is being written for `POST /cash-registers/sessions/:id/close`
- WHEN the live response is inspected
- THEN the FE type MUST match the confirmed envelope, not an assumption carried over from another module

### Requirement: Cash Movements (Gastos)

The system MUST allow registering a cash movement (expense/withdrawal) against an active session via `POST /cash-registers/movements`, and listing movements via `GET /cash-registers/movements`.

#### Scenario: Register an expense

- GIVEN an active cash session
- WHEN the cashier registers an expense with amount and category
- THEN the movement is created and appears in the session's movement list

#### Scenario: Annul a movement

- GIVEN a previously registered movement
- WHEN the cashier annuls it via `POST /cash-registers/movements/:id/annul`
- THEN the movement is marked annulled and excluded from expected-amount calculations

### Requirement: Session Close with Arqueo

The system MUST let the cashier review `GET /:id/pending-before-close` and `GET /:id/expected-amount` before submitting `POST /:id/close`, then submit a cash closure (arqueo) via `POST /cash-registers/closures` capturing counted amount vs. expected amount.

#### Scenario: Close with no pending items, no discrepancy

- GIVEN an active session with zero pending orders and counted cash equal to expected
- WHEN the cashier closes the session
- THEN the session closes with a zero-discrepancy closure record

#### Scenario: Pending orders block normal close

- GIVEN an active session with open/unpaid orders
- WHEN the cashier attempts a normal close
- THEN the FE MUST show the pending items from `GET /:id/pending-before-close` and prevent close until resolved or forced

#### Scenario: Counted amount differs from expected

- GIVEN expected amount of 1000 and counted amount of 950
- WHEN the closure is submitted
- THEN the discrepancy (-50) MUST be recorded and shown to the cashier

### Requirement: Forced Close

The system MUST support `POST /:id/force-close` for sessions with pending orders, requiring explicit confirmation and a reason, per the DTO's live required fields.

#### Scenario: Forced close with pending orders

- GIVEN an active session with unresolved pending orders
- WHEN the cashier confirms a forced close with a reason
- THEN the session closes and the forced-close reason is persisted

### Requirement: Sales-by-Payment-Method Breakdown

The system MUST display the session's payment-method breakdown via `GET /:id/sales-by-payment-method` during the close/arqueo review step.

#### Scenario: Breakdown shown before close

- GIVEN an active session with mixed-method sales recorded
- WHEN the cashier opens the close screen
- THEN the breakdown by payment method is shown before confirming the closure
