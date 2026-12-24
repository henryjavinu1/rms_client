# Cocina (KDS) Specification

## Purpose

Kitchen display: view tickets by station, advance item kitchen status, and recover (undo) an item — consuming `operation.kitchen.*` live endpoints.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `operation/kitchen.routes.ts`, `kitchen.controller.ts`, and `kitchen.dto.ts` (`GetKitchenTicketsByStationDto`, `UpdateItemKitchenStatusDto`) live before coding — confirm exact kitchen-status enum values and the monitor/station response shapes, which have not been built by this codebase yet (unlike `orders.*`, already proven).

#### Scenario: Status enum confirmed live

- GIVEN the KDS board renders item status as colored chips
- WHEN the live `kitchen_status` enum values are inspected
- THEN the chip mapping MUST use the exact confirmed enum values, not values inferred from the mockup alone

### Requirement: Tickets by Station

The system MUST display kitchen tickets filtered by station via `GET /operation/kitchen/tickets/:idStation`, grouped as sent-to-kitchen order items.

#### Scenario: Station with pending tickets

- GIVEN station "Cocina" has 3 pending items from 2 orders
- WHEN the cook opens the KDS for that station
- THEN both orders' pending items are shown grouped by order

#### Scenario: Station with no pending tickets

- GIVEN a station has zero pending items
- WHEN the cook opens its KDS view
- THEN an explicit empty state is shown

### Requirement: Branch-Wide Monitor

The system MUST display a branch-wide kitchen monitor via `GET /operation/kitchen/monitor/:idBranch` for a cross-station overview.

#### Scenario: Monitor shows all stations

- GIVEN multiple stations have active tickets
- WHEN a supervisor opens the monitor view
- THEN tickets from all stations for that branch are visible

### Requirement: Item Status Advancement

The system MUST allow advancing an item's kitchen status via `PATCH /operation/kitchen/items/:idItem/status`.

#### Scenario: Mark item as ready

- GIVEN an item in "in preparation" status
- WHEN the cook marks it ready
- THEN the item's status updates and it reflects in the order's view in Mesas

### Requirement: Item Recovery

The system MUST allow recovering (undoing) a mistakenly advanced item via `POST /operation/kitchen/items/:idItem/recover`.

#### Scenario: Undo accidental status change

- GIVEN an item was marked ready by mistake
- WHEN the cook triggers recover
- THEN the item returns to its prior kitchen status
