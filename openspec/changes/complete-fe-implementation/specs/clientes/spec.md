# Clientes Specification

## Purpose

Minimal customer search/create, exactly enough to unblock Domicilio orders, which require `idCustomer` (`ps_create_order` RAISE EXCEPTION already confirmed live). This is explicitly NOT a full CRM.

## Out of Scope (explicit)

Purchase history, saldo/cuentas-por-cobrar view, customer-level reports. None of these are built in this pass.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `customers/customers.routes.ts` and `customers.controller.ts`/`customers.dto.ts` live — confirm `GET /customers/by-phone/:phone` and `GET /customers?...` (`GetCustomersFiltersDto`) response shapes, and `POST /customers` (`CreateCustomerDto`) required fields, before coding.

#### Scenario: by-phone response shape confirmed

- GIVEN the Domicilio flow searches by phone
- WHEN `GET /customers/by-phone/:phone` is called live
- THEN the FE type MUST match the confirmed response, including the not-found case shape

### Requirement: Customer Search

The system MUST allow searching an existing customer by phone (`GET /customers/by-phone/:phone`) or name (`GET /customers` with filters) from within the Domicilio order flow.

#### Scenario: Found by phone

- GIVEN a customer with phone "99998888" exists
- WHEN the waiter searches that phone during Domicilio order creation
- THEN the customer's name/id is shown and selectable

#### Scenario: Not found

- GIVEN no customer matches the search
- WHEN the search returns empty
- THEN the FE offers a "create new customer" action inline

### Requirement: Minimal Customer Creation

The system MUST allow creating a customer with the minimum fields required by `CreateCustomerDto` (verified live), sufficient to obtain an `idCustomer` for the order.

#### Scenario: Create customer inline during Domicilio flow

- GIVEN no existing customer matches the search
- WHEN the waiter submits name + phone
- THEN a new customer is created and its id is immediately used as `idCustomer` on `POST /operation/orders`

### Requirement: Domicilio Unblock

The system MUST re-enable the "Domicilio" order type in `src/rms/tables/`, currently disabled because `idCustomer` was unavailable.

#### Scenario: Domicilio order created with customer

- GIVEN a customer has been found or created
- WHEN the waiter creates a Domicilio order
- THEN `POST /operation/orders` succeeds with `orderType: "DOMICILIO"` and the resolved `idCustomer`
