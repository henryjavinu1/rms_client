# Configuración Specification

## Purpose

System/branch configuration screens over `rms_api`'s `config.*` module (printers, stations, operation settings) and `security.*` fiscal/tax configuration already partially modeled in DTOs.

## Requirements

### Requirement: API Contract Verification

The implementation MUST verify `rms_api` `config/printers.routes.ts`, `stations.routes.ts`, `operationSettings.routes.ts` plus `security/companyTaxProfile.routes.ts`, `taxRates.routes.ts`, `paymentMethods.routes.ts`, `fiscalAuthorizations.routes.ts` live before coding each settings screen — `config.*` create endpoints are confirmed to return bare `{data:"<uuid>"}`, same gotcha as `inventory.*`; do not assume the wrapped shape.

#### Scenario: Bare-uuid create response handled

- GIVEN a new printer is registered via `POST /config/printers`
- WHEN the response is parsed
- THEN the FE MUST read the bare `data: "<uuid>"` string

### Requirement: Station Management

The system MUST allow listing/creating kitchen stations (already consumed read-only by Mesas' ProductPicker station grouping).

#### Scenario: Create station

- GIVEN the admin submits a new station name
- WHEN they save
- THEN the station is created and becomes assignable on product creation in Menú

### Requirement: Printer Configuration

The system MUST allow listing/creating printer configurations per `config/printers.routes.ts`.

#### Scenario: Register a printer

- GIVEN the admin submits printer name + connection details per the live DTO
- WHEN they save
- THEN the printer appears in the list

### Requirement: Operation Settings

The system MUST allow viewing/updating branch-level operation settings per `operationSettings.routes.ts`.

#### Scenario: Update a setting

- GIVEN an existing operation setting value
- WHEN the admin changes and saves it
- THEN the new value is persisted and reflected on next read

### Requirement: Fiscal/Tax Configuration

The system MUST allow viewing company tax profile, tax rates, payment methods, and fiscal authorizations needed by Facturación (CU-05 depends on an active fiscal authorization existing).

#### Scenario: No active fiscal authorization

- GIVEN no active fiscal authorization is configured
- WHEN Configuración is opened
- THEN this is flagged clearly, since it blocks Facturación's invoice emission
