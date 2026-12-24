# Inventario Specification

## Purpose

Stock catalog and level management: units, warehouses, internal locations, stock queries, and physical takes, backed by `rms_api`'s `inventory.*` module.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `inventory/units.routes.ts`, `warehouses.routes.ts`, `warehouseTypes.routes.ts`, `internalLocations.routes.ts`, `stock.routes.ts`, `physicalTake.routes.ts` plus controllers/DTOs live before coding each sub-screen — `inventory.*` endpoints are confirmed to return bare `{data:"<uuid>"}` on create (not `{data:{id_x}}`), per the already-documented gotcha; do not assume the wrapped shape used by `operation.*`/`cash_registers.*`.

#### Scenario: Bare-uuid create response handled

- GIVEN a new warehouse is created via `POST /inventory/warehouses`
- WHEN the response is parsed
- THEN the FE MUST read the bare `data: "<uuid>"` string, not `data.id_warehouse`

### Requirement: Warehouse and Location Management

The system MUST allow listing/creating warehouses, warehouse types, and internal locations.

#### Scenario: Create warehouse

- GIVEN the admin submits a new warehouse name and type
- WHEN they save
- THEN the warehouse appears in the list and is selectable for stock operations

### Requirement: Stock Level Queries

The system MUST allow viewing current stock levels per product/warehouse via the live `stock.routes.ts` query endpoints.

#### Scenario: View stock for a product

- GIVEN a product has stock in two warehouses
- WHEN the admin opens its stock detail
- THEN both warehouse quantities are shown

#### Scenario: Product with no stock recorded

- GIVEN a product has no stock entries yet
- WHEN the admin opens its stock detail
- THEN an explicit zero/empty state is shown, not an error

### Requirement: Physical Take (Toma Física)

The system MUST allow registering a physical inventory take and reviewing the resulting variance, per the live `physicalTake.routes.ts` DTOs.

#### Scenario: Register a count matching system stock

- GIVEN system stock of 50 units
- WHEN the physical count submitted is 50
- THEN the take is recorded with zero variance

#### Scenario: Register a count with variance

- GIVEN system stock of 50 units
- WHEN the physical count submitted is 47
- THEN the take is recorded with a -3 variance shown to the user
