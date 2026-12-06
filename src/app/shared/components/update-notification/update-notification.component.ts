import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UpdateService } from '../../../core/services/update.service';

@Component({
  selector: 'app-update-notification',
  imports: [],
  templateUrl: './update-notification.component.html',
  styleUrl: './update-notification.component.scss'
})
export class UpdateNotificationComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  updateAvailable = false;
  isUpdating = false;

  constructor(private _updateService: UpdateService) {}

  ngOnInit(): void {
    this._updateService.updateAvailable$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((available: boolean) => {
      this.updateAvailable = available;
      if (!available) {
        this.isUpdating = false;
      }
    });
  }

  reload(): void {
    if (this.isUpdating) return;
    this.isUpdating = true;
    this._updateService.reloadApp();
  }

  dismiss(): void {
    this._updateService.dismissUpdate();
  }
}
