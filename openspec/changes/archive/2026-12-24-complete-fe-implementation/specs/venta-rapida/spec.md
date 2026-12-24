# Venta Rápida Specification

## Purpose

Quick-sale counter flow for `MOSTRADOR`-type orders: no table assignment, open order → add items → charge, reusing `orders.service.ts` and the new `facturacion` module rather than duplicating order/charge logic.

## Requirements

### Requirement: API Contract Verification

The implementation MUST confirm that `orderType: "MOSTRADOR"` on `POST /operation/orders` (already a valid `CreateOrderPayload` value) behaves correctly end-to-end for a tableless order before building the quick-sale UI, since it has only been exercised for `MESA`/`LLEVAR` orders so far in `src/rms/tables/`.

#### Scenario: MOSTRADOR order created without table

- GIVEN no `idTable` is provided
- WHEN a `MOSTRADOR` order is created
- THEN the API accepts it and the order has `id_table: null`

### Requirement: Quick Product Selection

The system MUST reuse the existing `ProductPicker` component/service from `src/rms/tables/` for product and modifier selection, not a duplicated implementation.

#### Scenario: Add product with required modifier

- GIVEN a product with a required UNICA modifier group
- WHEN added to a quick sale
- THEN the modifier selection is enforced identically to the Mesas flow

### Requirement: Skip-Kitchen Option

The system MUST allow sending items directly to facturación without a mandatory kitchen-routing step when the sold items require no kitchen preparation (e.g., REVENTA-only sale), while still allowing `send-to-kitchen` when PLATILLO items are present.

#### Scenario: REVENTA-only quick sale

- GIVEN a quick sale contains only REVENTA products
- WHEN the cashier proceeds to charge
- THEN the order does not require a `send-to-kitchen` step first

#### Scenario: Quick sale with a PLATILLO item

- GIVEN a quick sale contains a PLATILLO product tied to a station
- WHEN the cashier confirms the sale
- THEN the item MUST be sent to kitchen before charging, same as the Mesas flow

### Requirement: Charge via Facturación

The system MUST hand off the completed quick-sale order to the `facturacion` module's charge flow rather than implementing a separate payment UI.

#### Scenario: Charge quick sale

- GIVEN a quick-sale order ready to charge
- WHEN the cashier proceeds to pay
- THEN the same mixed-payment facturación screen used by Mesas is shown
