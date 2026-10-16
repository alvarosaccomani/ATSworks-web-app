# Module 06: Customers, Addresses and Routes

## 1. Functional Purpose and Access Routes
This module manages the Customer database (operational CRM), physical branch/service location records with precision georeferencing, subscription plan linking, and route stop sequencing.

* **Access Routes**:
  * `/admin/user/customers`: Main customer directory.
  * `/admin/user/customer/new`: New customer registration.
  * `/admin/user/customer/:cus_uuid`: Customer profile and details.
  * `/admin/user/customers-order`: Route stop sequencing and reordering tool.
  * `/admin/user/customer-works`: Historical work orders tied to a customer.
  * `/admin/user/address/:cus_uuid/:adr_uuid/:cus_subscriptionplanbycustomer`: Address and subscription plan management.

---

## 2. Customer Directory (`CustomersComponent` / `CustomerComponent`)
* **Code location**: `src/app/admin/user/customers/` & `src/app/admin/user/customer/`
* **Customer Profile Attributes**:
  * **Full Name / Business Name (`cus_fullname`)**: Mandatory text entry.
  * **Tax ID / Identification**: Tax classification number.
  * **Contact Phone and Email**: Communication channels for operational updates.
  * **Default Route / Zone (`rou_uuid`)**: Associates the customer with a standard dispatch area.
* **Directory Actions**:
  * Quick query filter across business names.
  * Direct shortcut to address and branch management.
  * Quick access to customer work history (`customer-works`).
  * Edit and delete capabilities with `SweetAlert2` confirmations.

---

## 3. Addresses and Geolocation (`AddressComponent`)
* **Code location**: `src/app/admin/user/address/`
* **Interactive Coordinate Picker (`MapPickerComponent`)**:
  * Enables operators to click on a map canvas to pin exact latitude (`adr_lat`) and longitude (`adr_lng`) coordinates.
  * Incorporates reverse geocoding lookup via `GeocoderService`.
* **Subscription Plan Association (`SubscriptionPlanInterface`)**:
  * Couples the address with a service contract (`cus_subscriptionplanbycustomer`), specifying maintenance schedules and recurring coverage tiers.

---

## 4. Route Stop Sequencing (`CustomersOrderComponent`)
* **Code location**: `src/app/admin/user/customers-order/`
* Visual tool to sequence stops along a selected route, ensuring technicians visit premises in an optimized chronological sequence.
