# Módulo 01: Autenticação e Controle de Acesso

## 1. Objetivo Funcional e Rotas de Acesso
O módulo de Autenticação gerencia a porta de entrada segura para a plataforma **ATSworks**, realizando a verificação de identidade dos usuários, armazenamento de tokens JWT e roteamento condicional baseado em papéis (Administrador/Operador vs. Cliente).

* **Rotas Principais**:
  * `/auth/login`: Tela principal de autenticação com credenciais locais.
  * `/auth/sso`: Receptor de retorno (callback) para autenticação Single Sign-On (SSO).
  * `**`: Redirecionamento automático de rotas não encontradas para `/auth/login`.

---

## 2. Componentes e Fluxos de Usuário

### 2.1 Tela de Login (`LoginComponent`)
* **Localização do código**: `src/app/admin/auth/login/`
* **Layout contêiner**: `AuthLayoutComponent` (`src/app/auth/auth-layout/`).
* **Campos do Formulário e Validações**:
  * **Usuário (`usr_username`)**: Campo de texto obrigatório com validação de preenchimento.
  * **Senha (`usr_password`)**: Campo de senha obrigatório.
  * **Lembrar Sessão**: Opção para persistir o identificador de sessão no armazenamento local.
* **Botões e Ações**:
  * **Botão "Entrar" (`submit`)**: Executa o método `login()`. Realiza requisição HTTP POST via `AuthService.login()`.
    * Em caso de sucesso: Armazena o token JWT e dados da empresa/usuário no `SessionService` (`localStorage`), redirecionando para `/admin/user/dashboard` ou `/customer/customer-works` de acordo com a função atribuída.
    * Em caso de falha: Exibe um alerta visual com `SweetAlert2` informando o erro de autenticação.
  * **Botão / Link "SSO"**: Redireciona para o provedor de identidade corporativo configurado.

### 2.2 Callback de Single Sign-On (`SsoCallbackComponent`)
* **Localização do código**: `src/app/auth/sso-callback/`
* **Comportamento**: Captura os parâmetros de autenticação federada na URL, delega a validação ao `AuthService.handleSsoCallback()` e inicializa a sessão ativa.

---

## 3. Segurança, Guards e Interceptores

### 3.1 `roleGuard` (`src/app/core/guards/role.guard.ts`)
* Protege a navegação para os caminhos `/admin` e `/customer`.
* Verifica a autenticação ativa através de `SessionService.isAuthenticated()`.
* Analisa os metadados da rota (`data: { role: 'admin' }` ou `data: { role: 'cliente' }`). Redireciona usuários não autorizados para `/auth/login`.

### 3.2 `jwtInterceptor` (`src/app/core/interceptors/jwt.interceptor.ts`)
* Interceptor HTTP funcional que monitora as requisições enviadas por `HttpClient`.
* Obtém o token Bearer via `SessionService.getToken()`.
* Adiciona o cabeçalho `Authorization: Bearer <token>` a todas as chamadas de API protegidas.
