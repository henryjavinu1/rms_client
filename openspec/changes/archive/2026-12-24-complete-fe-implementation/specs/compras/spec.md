# Compras Specification

## Purpose

Purchases flow: suppliers and purchase orders/receipts, backed by `rms_api`'s `inventory.suppliers.*`/`purchaseOrders.*`/`purchaseReceipts.*`.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `inventory/suppliers.routes.ts`, `supplierContacts.routes.ts`, `supplierBankAccounts.routes.ts`, `purchaseOrders.routes.ts`, `purchaseReceipts.routes.ts` plus controllers/DTOs live before coding — these are nested-ownership routes (contacts/bank accounts scoped under `:idSupplier`, same pattern as `customerAddresses`), and purchase-order-to-receipt linkage MUST be confirmed from the live DTOs, not assumed from the module name.

#### Scenario: Nested supplier routes confirmed

- GIVEN supplier contacts are managed from the supplier detail screen
- WHEN the live route is inspected
- THEN the FE MUST call the nested `/suppliers/:idSupplier/contacts` path, not a flat `/supplier-contacts` path

### Requirement: Supplier Management

The system MUST allow listing/creating suppliers with contacts and bank accounts.

#### Scenario: Create supplier with one contact

- GIVEN the admin submits supplier name + one contact
- WHEN they save
- THEN the supplier and its nested contact are both persisted and shown on the supplier detail screen

### Requirement: Purchase Order Creation

The system MUST allow creating a purchase order against a supplier with line items (product, quantity, unit cost).

#### Scenario: Create purchase order

- GIVEN an existing supplier and at least one product
- WHEN the admin creates a purchase order with 2 line items
- THEN the order is created in its initial status and listed under that supplier

### Requirement: Purchase Receipt Against an Order

The system MUST allow registering a purchase receipt against an existing purchase order, updating stock per the live `purchaseReceipts` DTO contract.

#### Scenario: Full receipt matches order quantities

- GIVEN a purchase order with 10 units pending
- WHEN a receipt for all 10 units is registered
- THEN the order is marked fully received and stock increases accordingly

#### Scenario: Partial receipt

- GIVEN a purchase order with 10 units pending
- WHEN a receipt for 6 units is registered
- THEN the order shows 4 units still pending and stock increases by 6
