# Module 02: Dashboard and Real-Time Metrics

## 1. Functional Purpose and Access Routes
The Dashboard module serves as the operational and analytical hub of **ATSworks**. It provides real-time visibility into work order volumes, service fulfillment rates, status distribution, and recent activity from personnel and customers.

* **Access Route**: `/admin/user/dashboard`
* **Layout**: `UserLayoutComponent` (`src/app/admin/user/user-layout/`).
* **Controller**: `DashboardComponent` (`src/app/admin/user/dashboard/dashboard.component.ts`).

---

## 2. Visual Elements and Features

### 2.1 Dynamic Metric Cards
* Displays real-time key performance indicators (KPIs) filtered by the active company context (`cmp_uuid`):
  * **Total Works**: Cumulative volume of work orders recorded in the period.
  * **Pending Works**: Queue of pending field tasks awaiting dispatch.
  * **Completed Works**: Ratio and count of successfully fulfilled orders.
  * **Rescheduled / Recoverable Works**: Alerts for interrupted or postponed service requests.

### 2.2 Interactive Analytical Charts (Apache ECharts)
* **Historical Trends Chart**: Chronological progression of created vs. executed work orders.
* **Work States Distribution Chart**: Circular/bar chart breaking down the percentage of orders across operational states (`WorkStateInterface`).
* **Responsive Scaling**: `@HostListener('window:resize')` automatically triggers canvas redraws upon screen resizing or mobile device rotation.

### 2.3 Recent Activity Feed
* Chronological timeline of system events: customer onboarding, work order status transitions, technician assignments, and user activity.

---

## 3. Real-Time Synchronization and Reactivity

### 3.1 WebSocket Integration (`SocketService`)
* The component binds to real-time `Socket.IO` server events:
  * `work_created`, `work_updated`, `work_deleted`
  * `customer_created`, `customer_deleted`
  * `user_created`, `user_deleted`
* When an event payload matching the active company ID arrives, dashboard metrics and charts refresh automatically without requiring a full page reload.

### 3.2 Multitenant Context Switching (`SharedDataService`)
* Observes the `selectedCompany$` stream. Switching the active organization from the top navigation bar immediately rebinds the socket listeners and reloads all analytical datasets.
