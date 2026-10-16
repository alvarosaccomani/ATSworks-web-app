# Module 03: Comprehensive Work Orders Management

## 1. Functional Purpose and Access Routes
This module forms the operational core of **ATSworks**, providing complete lifecycle management for Work Orders (WO): creation, technical assignment, route planning, rescheduling, status tracking, and audit history.

* **Access Routes**:
  * `/admin/user/works`: Primary work orders data grid.
  * `/admin/user/pending-works`: Queue of pending and reschedule-ready tasks.
  * `/admin/user/work/new`: Work order creation form.
  * `/admin/user/work/:wrk_uuid`: Existing work order editing view.
  * `/admin/user/works-order`: Priority reordering interface.
  * `/admin/user/work-schedule`: Calendar-based scheduling.
  * `/admin/user/massive-works`: Bulk generation of scheduled tasks.

---

## 2. Primary Work Orders Grid (`WorksComponent`)
* **Code location**: `src/app/admin/user/works/`
* **Adaptive Views**:
  * **Desktop Table (`desktop-only-view`)**: Interactive grid showing: `#`, `CUSTOMER`, `ROUTE`, `WORK DATE`, `ITEM CATEGORY`, `STATUS`, `DESCRIPTION`, `HISTORY`, `WORKSHEET`, `UPDATE`, and `DELETE`.
  * **Mobile Cards (`mobile-only-view`)**: Touch-optimized compact card list tailored for field tablets and mobile supervisors.
* **Advanced Filters**:
  * Date range: Start Date (`searchDateFrom`) and End Date (`searchDateTo`).
  * Customer query filter (`searchCustomer`).
  * Status filter (`nz-select` bound to `workStates`).
  * Sorting controls (`fieldSortValue`, `sortValue` ASC/DESC) and page size selector (10, 25, 50, 100).
  * "SEARCH" and "CLEAR FILTERS" action buttons.
* **Inline Actions**:
  * **Quick Status Change**: Direct dropdown in the "STATUS" column. Triggers a `SweetAlert2` confirmation prompt and saves changes via `WorksService.updateWork()`.
  * **History Drawer (`isHistoryDrawerOpen`)**: Slide-out drawer querying `WorksHistoryService.getWorksHistoriesByWorkUuid()` to render a chronological audit log with timestamps, operators, and transition notes.
  * **Worksheet Access**: Navigates to `/admin/user/work-sheet/:wrk_uuid` when the order is "Pending" or "Rescheduled"; redirects to `/admin/user/work-sheet-view/:wrk_uuid` once finalized.
  * **Edit Button**: Available exclusively for pending/open work orders.
  * **Deletion**: Confirmation dialog via `SweetAlert2` before calling `WorksService.deleteWork()`.

---

## 3. Work Order Form (`WorkComponent`)
* **Code location**: `src/app/admin/user/work/`
* **Customer Selection Mode (`nz-radio-group`)**:
  * **Fixed Customer (`fixed_client`)**:
    * Route / Zone selector (`routes`).
    * Customer dropdown (`customers`), loading customer details asynchronously.
    * Address / Service Location selector (`addresses`).
  * **Eventual Customer (`eventual_client`)**:
    * Free-text fields: Customer Name (`wrk_customer`), Address (`wrk_address`), and Contact Phone (`wrk_phone`).
* **Service Details**:
  * Work Date (`wrk_workdate`): Required date picker.
  * Description / Notes (`wrk_description`).
  * Item Model / Template (`modelItems`): Dynamically renders the **Dynamic Details Table** (`DynamicTableComponent`).
* **Dynamic Details Table (`DynamicTableComponent`)**:
  * Inputs technical parameters, inspection criteria, and quantities based on the selected item model.
  * Validates required entries (`wrkd_key`).
* **Technical Staff Assignment**:
  * Assigns up to 4 concurrent operators (`wrk_operator_uuid1` to `wrk_operator_uuid4`) selected from company employees.
