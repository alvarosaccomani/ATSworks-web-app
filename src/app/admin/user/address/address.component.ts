import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { MapPickerComponent, SelectedLocation } from '../../../shared/components/map-picker/map-picker.component';
import { AddressInterface } from '../../../core/interfaces/address';
import { SubscriptionPlanInterface } from '../../../core/interfaces/subscription-plan';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { AddressesService } from '../../../core/services/addresses.service';
import { SubscriptionPlansService } from '../../../core/services/subscription-plans.service';
import { SharedDataService } from '../../../core/services/shared-data.service';

import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-address',
  standalone: true,
  imports: [
    FormsModule,
    HeaderComponent,
    MapPickerComponent,
    NzSelectModule
  ],
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss'
})
export class AddressComponent {

  private readonly destroyRef = inject(DestroyRef);

  public address!: AddressInterface;
  public subscriptionsPlans: SubscriptionPlanInterface[] = [];
  public cus_subscriptionplanbycustomer: boolean = false;
  public isLoading: boolean = false;
  public headerConfig: any = {};

  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _sessionService: SessionService,
    private _messageService: MessageService,
    private _addressesService: AddressesService,
    private _subscriptionPlansService: SubscriptionPlansService,
    private _sharedDataService: SharedDataService
  )
  {
    this.isLoading = false;
    this.addressInit();
  }

  ngOnInit(): void {
    this.address.cmp_uuid = this._sessionService.getCompany().cmp_uuid;
    this.getSubscriptionsPlans(this.address.cmp_uuid!);

    this._route.params.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe( (params) => {
      this.address.cus_uuid = params['cus_uuid'];
      this.cus_subscriptionplanbycustomer = (params['cus_subscriptionplanbycustomer'] === "true" ? true : false);
      if(params['adr_uuid'] && params['adr_uuid'] != 'new') {
        this.headerConfig = {
          title: "ACTUALIZAR DIRECCION",
          description: "Ficha para actualizar una Direccion.",
          icon: "fas fa-sync-alt fa-fw"
        }        
        this.address.adr_uuid = params['adr_uuid'];
        this.getAddressById(this.address.cmp_uuid!, params['cus_uuid'], params['adr_uuid']);
      } else {
        this.headerConfig = {
          title: "AGREGAR DIRECCION",
          description: "Ficha para agregar una Direccion.",
          icon: "fas fa-plus fa-fw"
        }
      }
    });

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company) {
        this.address.cmp_uuid = company.cmp_uuid;
        if (this.address.cus_uuid && this.address.adr_uuid && this.address.adr_uuid !== 'new') {
          this.getAddressById(this.address.cmp_uuid!, this.address.cus_uuid, this.address.adr_uuid);
        }
      }
    });
  }

  public addressInit(): void {
    this.address = {
      cmp_uuid: null,
      adr_uuid: 'new',
      cus_uuid: null,
      cus: null,
      adr_address: null,
      adr_city: null,
      adr_province: null,
      adr_postalcode: null,
      adr_dimensions: null,
      subp_uuid: null,
      subp: null,
      adr_createdat: null,
      adr_updatedat: null,
      adr_active: true,
      adr_lat: null,
      adr_lng: null
    }
  }

  private getAddressById(cmp_uuid: string, cus_uuid: string, adr_uuid: string): void {
    this._addressesService.getAddressById(cmp_uuid, cus_uuid, adr_uuid).subscribe(
      (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.address = response.data;
        } else {
          //this.status = 'error'
        }
      },
      (error: any) => {
        let errorMessage = <any>error;
        console.error(errorMessage);

        if(errorMessage != null) {
          //this.status = 'error'
        }
      }
    )
  }

  private getSubscriptionsPlans(cmp_uuid: string) {
    this._subscriptionPlansService.getSubscriptionsPlans(cmp_uuid).subscribe(
      (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.subscriptionsPlans = response.data;
        } else {
          //this.status = 'error'
        }
      },
      (error: any) => {
        let errorMessage = <any>error;
        console.error(errorMessage);

        if(errorMessage != null) {
          //this.status = 'error'
        }
      }
    )
  }

  public onSubscriptionPlanChange(selectedValue: string | null): void {
    const selectedSubscriptionPlan = this.subscriptionsPlans.find(
      (selectedSubscriptionPlan: SubscriptionPlanInterface) => selectedSubscriptionPlan.subp_uuid === selectedValue
    );
    if (selectedSubscriptionPlan) {
      //this.setModelItem(selectedSubscriptionPlan);
    }
  }

  private validate(): boolean {
    if(!this.address.adr_address) {
      this._messageService.error(
        "Error", 
        "El nombre de la direccion no puede estar vacio."
      );
      return false;
    }

    if(this.address.adr_city && this.address.adr_city.length > 100) {
      this._messageService.error(
        "Error", 
        "La ciudad no puede superar los 100 caracteres."
      );
      return false;
    }

    if(this.address.adr_province && this.address.adr_province.length > 100) {
      this._messageService.error(
        "Error", 
        "La provincia no puede superar los 100 caracteres."
      );
      return false;
    }
    
    if(this.address.adr_postalcode && this.address.adr_postalcode.length > 20) {
      this._messageService.error(
        "Error", 
        "El codigo postal no puede superar los 20 caracteres."
      );
      return false;
    }

    if(!this.cus_subscriptionplanbycustomer && !this.address.subp_uuid) {
      this._messageService.error(
        "Error", 
        "Debe seleccionar un plan de subscripcion."
      );
      return false;
    }

    return true;
  }

  private async updateAddress(formAddress: NgForm): Promise<void> {
    this.isLoading = true;
    this._addressesService.updateAddress(formAddress.form.value).subscribe(
      response => {
        if(response.success) {
          this.isLoading = false;
          const address = response.data;
          this._messageService.success(
            "Informacion", 
            "La direccion fue actualizada correctamente.",
            () => {
              this._router.navigate(['/admin/user/customer', address.cus_uuid]);
            }
          );
        } else {
          this.isLoading = false;
          //this.status = 'error'
        }
      },
      error => {
        this.isLoading = false;
        let errorMessage = <any>error;
        console.error(errorMessage);
        if(errorMessage != null) {
          this._messageService.error(
            "Error", 
            errorMessage.error.error
          );
        }
      }
    )
  }

  private async insertAddress(formAddress: NgForm): Promise<void> {
    this.isLoading = true;
      this._addressesService.saveAddress(formAddress.form.value).subscribe(
        response => {
          if(response.success) {
            this.isLoading = false;
            const address = response.data;
            this._messageService.success(
              "Informacion", 
              "La direccion fue agregada correctamente.",
              () => {
                this._router.navigate(['/admin/user/customer', address.cus_uuid]);
              }
            );
          } else {
            this.isLoading = false;
            //this.status = 'error'
          }
        },
        error =>{
            this.isLoading = false;
            let errorMessage = <any>error;
            console.error(errorMessage);
            if(errorMessage != null) {
              this._messageService.error(
                "Error", 
                errorMessage.error.error
              );
            }
        }
      )
  }

  public onSaveAddress(formAddress: NgForm): void {
    if(this.validate()) {
      if(this.address.adr_uuid && this.address.adr_uuid != 'new') {
        this.updateAddress(formAddress);
      } else {
        this.insertAddress(formAddress);
      }
    }
  }

  public onDireccionSeleccionada(location: SelectedLocation): void {
    this.address.adr_address = location.address;
    this.address.adr_city = location.ciudad || null;
    this.address.adr_province = location.provincia || null,
    this.address.adr_postalcode = location.codigoPostal || null,
    this.address.adr_lat = location.lat || null,
    this.address.adr_lng = location.lng || null
  }
}
