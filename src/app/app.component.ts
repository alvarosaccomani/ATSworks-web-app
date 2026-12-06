import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ConnectionService } from './core/services/connection.service';
import { UpdateNotificationComponent } from './shared/components/update-notification/update-notification.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    UpdateNotificationComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly destroyRef = inject(DestroyRef);
  title = 'ATSworks-web-app';

  constructor(
    private _nzMessageService: NzMessageService,
    private _connectionService: ConnectionService
  ) {}

  ngOnInit() {
    this._connectionService.connectionStatus$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((isOnline) => {
      if (isOnline) {
        this._nzMessageService.success('Conexión restablecida', { nzDuration: 3000 });
      } else {
        this._nzMessageService.error('Sin conexión a Internet', { nzDuration: 3000 });
      }
    });
  }
}
