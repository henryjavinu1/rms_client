# Menú Specification

## Purpose

CRUD UI for categories, products, and modifier groups — the same catalog consumed read-only today by Mesas' `ProductPicker`. This module reuses the already-proven `src/rms/tables/categories.service.ts`, `products.service.ts`, `modifierGroups.service.ts` rather than re-implementing them.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `inventory/categories.routes.ts`, `products.routes.ts`, `modifierGroups.routes.ts`, `modifiers.routes.ts`, `productModifierGroups.routes.ts` plus controllers/DTOs live, even though read paths were already proven in `src/rms/tables/`. Write paths (create/update/delete) are new surface and MUST be verified separately — a working `GET` does not guarantee the `POST`/`PATCH` DTO shape.

#### Scenario: Known gotcha re-confirmed

- GIVEN `inventory.ps_create_category` is missing `COALESCE(p_is_active, true)`
- WHEN the FE builds the create-category form
- THEN `isActive` MUST be sent explicitly on every create request to avoid the live NOT NULL failure

### Requirement: Category Management

The system MUST allow listing, creating, updating, and toggling active status of product categories.

#### Scenario: Create category

- GIVEN the admin opens "Nueva categoría"
- WHEN they submit a valid name and `isActive`
- THEN the category is created and appears in the list

### Requirement: Product Management

The system MUST allow listing, creating, updating, and deactivating products, including `PLATILLO` (requires `costSource: MANUAL|RECETA` and `cost`) and `REVENTA`/service types per the live DTO validation already discovered.

#### Scenario: Create PLATILLO without cost

- GIVEN the admin creates a PLATILLO product without `cost` or `costSource`
- WHEN they submit
- THEN the FE MUST block submission client-side with the same validation the API enforces, surfaced before the API call

#### Scenario: Create REVENTA product

- GIVEN the admin fills name, price, cost, category, station
- WHEN they submit
- THEN the product is created and immediately selectable in Mesas' ProductPicker

### Requirement: Modifier Group Management

The system MUST allow creating modifier groups (UNICA/MULTIPLE, `is_required`), adding options with extra price, and linking groups to products via `productModifierGroups`.

#### Scenario: Attach required single-choice group to a product

- GIVEN a product with no modifier groups
- WHEN the admin attaches an existing UNICA/required group
- THEN the product's ProductPicker entry in Mesas requires that choice before adding to an order

### Requirement: Empty-State Handling

The system MUST render a populated-catalog empty state distinct from a loading/error state, since prod catalog data may be sparse.

#### Scenario: No categories yet

- GIVEN zero categories exist
- WHEN the admin opens Menú
- THEN an explicit "no categories yet" empty state is shown, not a blank list
