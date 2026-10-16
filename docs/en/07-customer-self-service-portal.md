# Module 07: Customer Self-Service Portal

## 1. Functional Purpose and Access Routes
The Customer Portal provides a secure, streamlined environment where corporate and residential clients can track the status of their service orders, inspect completed technical worksheets, and update their account credentials.

* **Access Routes**:
  * `/customer/customer-works`: Work orders catalog for the authenticated customer.
  * `/customer/user`: Customer profile and security settings.
* **Container Layout**: `CustomerLayoutComponent` (`src/app/customer/customer-layout/`).

---

## 2. Customer Work Orders View (`CustomerWorksComponent`)
* **Code location**: `src/app/customer/customer-works/`
* **Session Context Hydration**:
  * Retrieves active user identity (`usr_uuid`) and company ID (`cmp_uuid`) from `SessionService`.
  * Fetches the linked customer profile through `CustomersService.getCustomerByUserId()` and populates associated locations via `AddressesService.getAddresses()`.
* **Query Filters**:
  * **Branch / Address Selector (`selectedAddressUuid`)**: Filters orders across different customer facilities.
  * **Temporal Ordering (`sortValue`)**: Defaults to chronological descending order (`DESC`).
  * **Pagination (`PaginationComponent`)**: Seamless page browsing across service histories.
* **Visual Status Badges**:
  * High-contrast color tags reflecting work order states: *Pending* (yellow/amber), *In Progress* (blue), *Completed* (green), *Rescheduled* (red).
* **Worksheet Access**:
  * Direct PDF document icon button opening the read-only completion report with initial/final photos, parts used, and signed sign-offs.

---

## 3. Customer User Profile (`UserComponent`)
* **Code location**: `src/app/customer/user/`
* Enables customer contacts to verify personal details and update portal login passwords.
