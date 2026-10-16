# Módulo 01: Autenticación y Control de Acceso

## 1. Objetivo Funcional y Rutas de Acceso
El módulo de Autenticación proporciona el punto de entrada seguro a la plataforma **ATSworks**, gestionando la verificación de identidad del usuario, emisión y almacenamiento del token JWT, y el enrutamiento condicional basado en roles (Administrador u Operador vs. Cliente).

* **Rutas principales**:
  * `/auth/login`: Pantalla principal de autenticación con credenciales locales.
  * `/auth/sso`: Receptor de callback para autenticación mediante Single Sign-On (SSO).
  * `**`: Comodín que redirige automáticamente a `/auth/login`.

---

## 2. Componentes y Flujos de Usuario

### 2.1 Pantalla de Inicio de Sesión (`LoginComponent`)
* **Ubicación de código**: `src/app/admin/auth/login/`
* **Layout contenedor**: `AuthLayoutComponent` (`src/app/auth/auth-layout/`).
* **Formulario reactivo**:
  * **Nombre de Usuario (`usr_username`)**: Campo de texto requerido. Validación de no vacío.
  * **Contraseña (`usr_password`)**: Campo de tipo password requerido.
  * **Recordar Sesión**: Persistencia de credenciales o sesión en almacenamiento local.
* **Botones y Acciones**:
  * **Botón "Ingresar" (`submit`)**: Dispara el método `login()`. Envía petición HTTP POST a través de `AuthService.login()`.
    * En caso de éxito: Almacena el token JWT y los datos de la empresa/usuario en `SessionService` (`localStorage`), y redirige a `/admin/user/dashboard` o `/customer/customer-works` según el rol detectado.
    * En caso de credenciales inválidas: Despliega una alerta modal de error con `SweetAlert2` informando el motivo del rechazo.
  * **Botón / Enlace "SSO"**: Redirige al proveedor de identidad corporativo configurado.

### 2.2 Callback de Single Sign-On (`SsoCallbackComponent`)
* **Ubicación de código**: `src/app/auth/sso-callback/`
* **Comportamiento**: Captura parámetros de autenticación federada en la URL (tokens de autorización o tickets temporales), delega la validación a `AuthService.handleSsoCallback()` y establece la sesión activa.

---

## 3. Seguridad, Guards e Interceptores

### 3.1 `roleGuard` (`src/app/core/guards/role.guard.ts`)
* Intercepta la navegación hacia `/admin` y `/customer`.
* Verifica la existencia de una sesión válida mediante `SessionService.isAuthenticated()`.
* Valida los metadatos de ruta (`data: { role: 'admin' }` o `data: { role: 'cliente' }`). Si el usuario no cuenta con el rol requerido o la sesión expiró, redirige inmediatamente a `/auth/login`.

### 3.2 `jwtInterceptor` (`src/app/core/interceptors/jwt.interceptor.ts`)
* Interceptor funcional de Angular que captura cada petición saliente por `HttpClient`.
* Recupera el token Bearer desde `SessionService.getToken()`.
* Añade la cabecera `Authorization: Bearer <token>` a los endpoints protegidos de la API.
