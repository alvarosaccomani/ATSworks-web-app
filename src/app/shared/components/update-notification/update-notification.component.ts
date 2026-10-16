import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { UpdateService } from '../../../core/services/update.service';

@Component({
  selector: 'app-update-notification',
  imports: [],
  templateUrl: './update-notification.component.html',
  styleUrl: './update-notification.component.scss'
})
export class UpdateNotificationComponent implements OnInit, OnDestroy {
  updateAvailable = false;
  isUpdating = false;
  private updateSubscription!: Subscription;

  constructor(private _updateService: UpdateService) {}

  ngOnInit(): void {
    this.updateSubscription = this._updateService.updateAvailable$.subscribe((available: boolean) => {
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

  ngOnDestroy(): void {
    if (this.updateSubscription) {
      this.updateSubscription.unsubscribe();
    }
  }
}
