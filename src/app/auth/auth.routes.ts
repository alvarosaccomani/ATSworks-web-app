import { Routes } from '@angular/router';

import { AuthLayoutComponent } from './auth-layout/auth-layout.component';
import { LoginComponent } from '../admin/auth/login/login.component';
import { SsoCallbackComponent } from './sso-callback/sso-callback.component';

export const AUTH_ROUTES: Routes = [
    {
        path: '',
        component: AuthLayoutComponent,
        children: [
            { path: 'login', component: LoginComponent},
            { path: 'sso', component: SsoCallbackComponent }
        ]
    }
];