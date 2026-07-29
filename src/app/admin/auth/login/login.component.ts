import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuthenticationInterface } from '../../../core/interfaces/authentication.interface';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {

  public user: AuthenticationInterface;
  public status: string = "";
  public identity: any = null;
  public token: any = null;
  public errorMessage: string = "";
  public showPassword: boolean = false;
  public isLoading: boolean = false; // Indica si se está procesando la solicitud

  constructor(
    private _router: Router,
    private _sessionService: SessionService,
    private _authService: AuthService
  ) {
    this.user = {
      usr_user: '',
      usr_nick: '',
      usr_email: '',
      usr_password: '',
      usr_doNotSignOut: false
    }
  }

  ngOnInit(): void {
    this.isLoading = false;
    this.checkAppConfig();
  }

  private checkAppConfig(): void {
    this._authService.getAppConfig().subscribe({
      next: (data: any) => {
        if (data.success && data.app_login_mode === 'central' && data.central_login_url) {
          window.location.href = data.central_login_url;
        }
      },
      error: (err) => console.error('Error al obtener la configuración SSO:', err)
    });
  }

  public togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  private validate(): boolean {
    if(!this.user.usr_user) {
      this.status = 'error';
      this.errorMessage = "El usuario no puede estar vacio";
      return false;
    }

    if(!this.user.usr_password) {
      this.status = 'error';
      this.errorMessage = "La contraseña no puede estar vacia";
      return false;
    }

    return true;
  }

  public onLogin(formLogin: NgForm): void {
    if(this.validate()) {      
      this.isLoading = true;
      this._authService.login(formLogin.form.value).subscribe({
        next: (response: any) => {
          this.identity = response.data;
          if(!this.identity || !this.identity.usr_uuid) {
            this.status = 'error';
          } else {
            //persist user data
            this._sessionService.setIdentity(JSON.stringify(this.identity));

            // Enviar evento de login exitoso al Kernel Central
            this._authService.logAuth(this.identity.usr_uuid, 'Works').subscribe({
              error: (err: any) => console.error('Error al enviar log a Central:', err)
            });

            //get token
            this.getToken();
          }
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          console.error(err);
          const errMsg = err.error?.error || err.error?.message || 'Error de conexión con el servidor';
          this.status = 'error';
          this.errorMessage = errMsg;
        }
      });
    }
  }

  private getToken(): void {
    this._authService.login(this.user, 'true').subscribe({
      next: (response: any) => {
        this.token = response.data.token;
        if(this.token.length <= 0) {
            this.status = 'error';
        } else {
            //persist user token
            this._sessionService.setToken(this.token);
            this.status = 'success';
            this._router.navigate(['/admin/user/no-company']);
        }
      },
      error: (err: any) => {
        console.error(err);
        this.status = 'error';
      }
    });
  }
}
