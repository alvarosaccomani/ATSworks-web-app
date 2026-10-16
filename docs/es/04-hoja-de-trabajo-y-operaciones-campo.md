# Módulo 04: Hoja de Trabajo y Operaciones de Campo

## 1. Objetivo Funcional y Rutas de Acceso
El módulo de Hoja de Trabajo está diseñado para digitalizar las operaciones de los técnicos en campo. Permite documentar la ejecución del servicio, capturar evidencias fotográficas, registrar mediciones técnicas y operar en entornos sin conectividad (offline).

* **Rutas de acceso**:
  * `/admin/user/work-sheet/:wrk_uuid`: Asistente interactivo de ejecución de orden de trabajo.
  * `/admin/user/work-sheet-view/:wrk_uuid`: Ficha técnica de lectura e impresión para auditoría o entrega al cliente.
  * `/admin/user/user-works`: Bandeja operativa personal asignada al técnico que ha iniciado sesión.

---

## 2. Flujo de Ejecución Guiado (`WorkSheetComponent`)
* **Ubicación de código**: `src/app/admin/user/work-sheet/`
* **Control de Pasos (`MultiStepComponent`)**:
  1. **Paso 1 - Inicio de Tarea y Evidencia Inicial**:
     * Verificación de datos del cliente, dirección geolocalizada y descripción del trabajo.
     * Captura de fotografía inicial mediante el componente de cámara (`CameraComponent`), almacenando la evidencia en `initImage`.
  2. **Paso 2 - Detalles Técnicos y Mediciones**:
     * Registro de parámetros operativos en `workDetailsDetail`: verificación de checklist, cantidades utilizadas y valores de prueba.
  3. **Paso 3 - Conclusión y Evidencia Final**:
     * Registro de observaciones adicionales en `workDetailsObservations`.
     * Selección de nuevo estado del servicio (e.g., "Finalizado", "A Recuperar/Reprogramar").
     * Captura de fotografía final (`finishImage`) certificando el trabajo completado.
  4. **Paso 4 - Cierre y Firma**:
     * Confirmación del operario responsable (`wrkd_worker`).
     * Finalización y guardado del parte de trabajo.

---

## 3. Soporte Offline y Sincronización Automática

### 3.1 Almacenamiento Local con PouchDB (`PouchdbService`)
* Si el técnico se encuentra en una zona sin cobertura celular, las imágenes en Base64, mediciones y cambios de estado se almacenan localmente en una base de datos IndexedDB gestionada por `PouchDB`.

### 3.2 Detección de Conectividad (`ConnectionService`)
* Monitorea activamente el estado de la red del dispositivo (`window.addEventListener('online')` / `navigator.onLine`).
* Tan pronto como se recupera la conexión a internet, el sistema sincroniza automáticamente los lotes de datos pendientes con la API central mediante `WorksService` y `WorksAttachmentsService`.

---

## 4. Vista de Solo Lectura y Consulta (`WorkSheetViewComponent`)
* **Ubicación de código**: `src/app/admin/user/work-sheet-view/`
* Presenta la ficha completa con las fotografías inicial/final, detalle de materiales, firmas y marcas de tiempo para visualización de supervisores y generación de comprobantes.
