# Module 04: Field Worksheet and Mobile Operations

## 1. Functional Purpose and Access Routes
The Field Worksheet module digitizes on-site operations for field technicians. It allows technicians to record service execution details, capture photo evidence, log technical measurements, and work seamlessly in offline environments.

* **Access Routes**:
  * `/admin/user/work-sheet/:wrk_uuid`: Interactive step-by-step worksheet wizard.
  * `/admin/user/work-sheet-view/:wrk_uuid`: Read-only summary view for audits or customer delivery.
  * `/admin/user/user-works`: Personal task queue for the currently logged-in technician.

---

## 2. Guided Execution Flow (`WorkSheetComponent`)
* **Code location**: `src/app/admin/user/work-sheet/`
* **Step-by-Step Wizard (`MultiStepComponent`)**:
  1. **Step 1 - Task Initiation & Initial Evidence**:
     * Review customer details, geolocated address, and work scope.
     * Take initial condition photos using the camera integration (`CameraComponent`), stored in `initImage`.
  2. **Step 2 - Technical Details and Measurements**:
     * Fill operational checklist parameters into `workDetailsDetail`: quantities used, equipment IDs, and test metrics.
  3. **Step 3 - Completion & Final Evidence**:
     * Enter additional service observations in `workDetailsObservations`.
     * Select outcome status (e.g., "Finished", "Reschedule Required").
     * Capture completion photo evidence (`finishImage`).
  4. **Step 4 - Technician Sign-off**:
     * Confirm responsible operator (`wrkd_worker`).
     * Final submission and order resolution.

---

## 3. Offline Capabilities and Automatic Synchronization

### 3.1 Local Storage with PouchDB (`PouchdbService`)
* In low-connectivity or remote field areas, Base64 image payloads, measurement logs, and status transitions persist locally in an IndexedDB database powered by `PouchDB`.

### 3.2 Connectivity Detection (`ConnectionService`)
* Continuously checks the device network status (`navigator.onLine` / window events).
* As soon as an active internet connection is re-established, queued offline records are automatically synchronized with the backend API via `WorksService` and `WorksAttachmentsService`.

---

## 4. Read-Only Audit View (`WorkSheetViewComponent`)
* **Code location**: `src/app/admin/user/work-sheet-view/`
* Renders a clean printable report displaying before-and-after photos, checklist records, timestamps, and technician signatures for supervisor validation and PDF export.
