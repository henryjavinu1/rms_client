# Delta for Home

## MODIFIED Requirements

### Requirement: Live Operational Data on Inicio

Inicio MUST display live operational data (open tables, active orders, kitchen queue, customers, cuentas por cobrar) sourced from real API calls, not hardcoded placeholder values.
(Previously: `src/rms/home/` rendered hardcoded placeholder data for all operational cards — no API calls made.)

#### Scenario: Open tables card reflects live state

- GIVEN 3 tables are currently open
- WHEN the user opens Inicio
- THEN the open-tables card shows 3, sourced from the live tables/orders endpoint (e.g. `fn_get_tables_floor` via `operation/tables`), with `Number()` coercion applied per the known numeric-as-string gotcha

#### Scenario: Active orders card reflects live state

- GIVEN 2 orders are currently `ABIERTA` or `CUENTA_SOLICITADA`
- WHEN the user opens Inicio
- THEN the active-orders card shows 2, sourced from a live orders query

#### Scenario: Kitchen queue card reflects live state

- GIVEN the `cocina-kds` module exists and station "Cocina" has 4 pending items
- WHEN the user opens Inicio
- THEN the kitchen card shows 4, sourced from `GET /operation/kitchen/monitor/:idBranch`

#### Scenario: Zero-state across all cards

- GIVEN no open tables, orders, or kitchen tickets exist
- WHEN the user opens Inicio
- THEN every card shows an explicit zero state, not stale hardcoded numbers

#### Scenario: Live data fetch fails

- GIVEN one of the backing endpoints returns an error
- WHEN Inicio renders
- THEN that specific card shows an error/retry state while unaffected cards still render their live data

### Requirement: API Contract Verification for Home Cards

Each Home card MUST be wired only after its backing endpoint's controller+service+DTO (or equivalent `fn_get_*` function/route) has been verified live — Home MUST NOT be wired to any module's endpoint before that module's own spec confirms the contract (e.g., the kitchen card depends on `cocina-kds` shipping first).
(Previously: no such requirement existed since Home had no live wiring at all.)

#### Scenario: Home wiring sequenced after dependency ships

- GIVEN `cocina-kds` has not yet shipped
- WHEN Home is wired in phase P1
- THEN the kitchen queue card is NOT wired yet and remains in its prior placeholder/deferred state until P2 ships `cocina-kds`
