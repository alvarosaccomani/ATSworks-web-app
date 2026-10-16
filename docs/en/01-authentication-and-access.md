# Module 01: Authentication and Access Control

## 1. Functional Purpose and Access Routes
The Authentication module provides the secure entry point to the **ATSworks** platform, managing user identity verification, JWT token issuance and storage, and role-based route protection (Administrator/Operator vs. Customer).

* **Main Routes**:
  * `/auth/login`: Primary sign-in screen using local credentials.
  * `/auth/sso`: Callback listener for federated Single Sign-On (SSO) authentication.
  * `**`: Wildcard fallback that redirects to `/auth/login`.

---

## 2. Components and User Flows

### 2.1 Sign-In Screen (`LoginComponent`)
* **Code location**: `src/app/admin/auth/login/`
* **Container layout**: `AuthLayoutComponent` (`src/app/auth/auth-layout/`).
* **Form Inputs and Validations**:
  * **Username (`usr_username`)**: Required text field with non-empty validation.
  * **Password (`usr_password`)**: Required password field.
  * **Remember Me**: Persists credentials or session identifier in local storage.
* **Buttons and Actions**:
  * **"Sign In" Button (`submit`)**: Triggers the `login()` method. Dispatches an HTTP POST request via `AuthService.login()`.
    * On success: Stores the JWT token and user/company payload in `SessionService` (`localStorage`), redirecting to `/admin/user/dashboard` or `/customer/customer-works` based on assigned roles.
    * On invalid credentials: Triggers a `SweetAlert2` error dialog detailing the authentication failure.
  * **"SSO" Button / Link**: Redirects to the configured corporate identity provider.

### 2.2 Single Sign-On Callback (`SsoCallbackComponent`)
* **Code location**: `src/app/auth/sso-callback/`
* **Behavior**: Parses URL query parameters (authorization codes or temporary tickets), validates authentication with `AuthService.handleSsoCallback()`, and initializes the application session.

---

## 3. Security, Guards and Interceptors

### 3.1 `roleGuard` (`src/app/core/guards/role.guard.ts`)
* Guards navigation across `/admin` and `/customer` paths.
* Validates active session via `SessionService.isAuthenticated()`.
* Inspects route metadata (`data: { role: 'admin' }` or `data: { role: 'cliente' }`). Unauthorized or unauthenticated requests are redirected to `/auth/login`.

### 3.2 `jwtInterceptor` (`src/app/core/interceptors/jwt.interceptor.ts`)
* Angular functional HTTP interceptor inspecting outgoing `HttpClient` requests.
* Extracts the Bearer token from `SessionService.getToken()`.
* Appends the `Authorization: Bearer <token>` header to protected API endpoints.
