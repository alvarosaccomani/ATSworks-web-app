import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { CustomersService } from '../../../core/services/customers.service';
import { RoutesService } from '../../../core/services/routes.service';
import { CustomerInterface, CustomerResults } from '../../../core/interfaces/customer';
import { RouteInterface } from '../../../core/interfaces/route';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { AddressesService } from '../../../core/services/addresses.service';
import { SettingsStateService } from '../../../core/services/settings-state.service';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-customers-order',
  imports: [
    FormsModule,
    HeaderComponent,
    PageNavTabsComponent,
    NzIconModule,
    NzSelectModule
  ],
  templateUrl: './customers-order.component.html',
  styleUrl: './customers-order.component.scss'
})
export class CustomersOrderComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);

  public customers: CustomerInterface[] = [];
  public routes: RouteInterface[] = [];
  public isLoading: boolean = false;
  public isLoadingRoutes: boolean = false;
  public searchRoute: string = '';
  public loadedRoute: string = '';
  private cmp_uuid!: string;

  public headerConfig: any = {
    title: "ORDEN DE CLIENTES",
    description: "Configurar el orden de los clientes.",
    icon: "fas fa-sort fa-fw"
  }

  public dataTabs: any = [
    {
      url: ['/admin/user/customer', 'new'],
      icon: "fas fa-plus fa-fw",
      title: "AGREGAR CLIENTE"
    },
    {
      url: ['/admin/user/customers'],
      icon: "fas fa-clipboard-list fa-fw",
      title: "LISTA DE CLIENTES"
    },
    {
      url: ['/admin/user/customers-order'],
      icon: "fas fa-sort fa-fw",
      title: "ORDEN DE CLIENTES"
    },
    {
      url: ['/admin/user/customer-works'],
      icon: "fas fa-briefcase fa-fw",
      title: "TRABAJOS POR CLIENTE"
    }
  ]

  constructor(
    private _sessionService: SessionService,
    private _messageService: MessageService,
    private _customersService: CustomersService,
    private _routesService: RoutesService,
    private _sharedDataService: SharedDataService,
    private _addressesService: AddressesService,
    private _settingsState: SettingsStateService
  ) { }

  ngOnInit(): void {
    this.cmp_uuid = this._sessionService.getCompany().cmp_uuid;
    this.getRoutes(this.cmp_uuid);

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company) {
        this.cmp_uuid = company.cmp_uuid;
        this.searchRoute = '';
        this.loadedRoute = '';
        this.customers = [];
        this.getRoutes(this.cmp_uuid);
      }
    });
  }

  public getCustomers(): void {
    if (!this.searchRoute) {
      return;
    }
    this.isLoading = true;
    this._customersService.getCustomers(this.cmp_uuid, undefined, undefined, this.searchRoute, 1, 100, 'cus_order', 'ASC').subscribe(
      (response: CustomerResults) => {
        this.customers = response.data;
        this.loadedRoute = this.searchRoute;
        this.isLoading = false;
      },
      (error) => {
        console.error(error);
        this.isLoading = false;
      }
    );
  }

  private getRoutes(cmp_uuid: string) {
    this._routesService.getRoutes(cmp_uuid).subscribe(
      (response: any) => {
        if (response.success) {
          this.routes = response.data;
        }
      },
      (error: any) => {
        console.error('[CustomersOrderComponent] Error al obtener recorridos:', error);
      }
    )
  }

  public clearSearch(): void {
    this.searchRoute = '';
    this.loadedRoute = '';
    this.customers = [];
  }

  public onSaveOrder(): void {
    if (this.customers.length === 0 || !this.searchRoute) {
      return;
    }

    this.isLoading = true;
    const orders = this.customers.map(c => ({
      cus_uuid: c.cus_uuid!,
      cus_order: c.cus_order!
    }));

    this._customersService.updateCustomersOrder(this.cmp_uuid, this.searchRoute, orders).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.success) {
          this._messageService.success("Información", "El orden de los clientes ha sido actualizado.");
          this.getCustomers();
        } else {
          this._messageService.error("Error", response.message || "Ocurrió un error al actualizar el orden de los clientes.");
        }
      },
      error: (err: any) => {
        console.error('Error updating customers order:', err);
        this.isLoading = false;
        this._messageService.error("Error", err.error?.error || "Ocurrió un error al actualizar el orden de los clientes.");
      }
    });
  }

  public moveUp(index: number): void {
    if (index > 0) {
      const temp = this.customers[index];
      this.customers[index] = this.customers[index - 1];
      this.customers[index - 1] = temp;
      this.reassignOrderValues();
    }
  }

  public moveDown(index: number): void {
    if (index < this.customers.length - 1) {
      const temp = this.customers[index];
      this.customers[index] = this.customers[index + 1];
      this.customers[index + 1] = temp;
      this.reassignOrderValues();
    }
  }

  private reassignOrderValues(): void {
    this.customers.forEach((customer, index) => {
      customer.cus_order = index + 1;
    });
  }

  public getSelectedRouteName(): string {
    const route = this.routes.find(r => r.rou_uuid === this.searchRoute);
    return route ? (route.rou_name || '') : '';
  }

  public get isTpsEnabled(): boolean {
    return this._settingsState.getBooleanSetting('ALLOW_TPS_ORDER', false);
  }

  public sortByTps(): void {
    if (this.customers.length < 3) {
      this._messageService.warning("Información", "Se necesitan al menos 3 clientes con coordenadas para optimizar la ruta.");
      return;
    }
    this.isLoading = true;

    // 1. Obtenemos las direcciones de la ruta para tener las coordenadas
    this._addressesService.getAddressesWithClient(this.cmp_uuid, this.searchRoute).subscribe({
      next: (res) => {
        if (!res.data || res.data.length === 0) {
          this.isLoading = false;
          this._messageService.error("Error", "No se encontraron direcciones geolocalizadas para este recorrido.");
          return;
        }

        // 2. Asociar a cada cliente su primer dirección válida con coordenadas
        const coordsMap = new Map<string, { lat: number; lng: number }>();
        res.data.forEach(addr => {
          if (addr.cus_uuid && addr.adr_lat && addr.adr_lng) {
            if (!coordsMap.has(addr.cus_uuid)) {
              coordsMap.set(addr.cus_uuid, { lat: addr.adr_lat, lng: addr.adr_lng });
            }
          }
        });

        // Filtramos los clientes que tienen ubicación válida
        const locatable = this.customers.filter(c => coordsMap.has(c.cus_uuid!));
        const nonLocatable = this.customers.filter(c => !coordsMap.has(c.cus_uuid!));

        if (locatable.length < 2) {
          this.isLoading = false;
          this._messageService.warning("Optimización cancelada", "No hay suficientes clientes con coordenadas válidas para calcular distancias.");
          return;
        }

        // 3. Algoritmo de Vecino Más Cercano (Nearest Neighbor TSP)
        const optimized: CustomerInterface[] = [];
        let unvisited = [...locatable];
        
        // Comenzamos con el primer cliente de la lista actual
        let current = unvisited.shift()!;
        optimized.push(current);

        const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const R = 6371; // Radio de la Tierra en km
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLon = (lon2 - lon1) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                    Math.sin(dLon/2) * Math.sin(dLon/2);
          return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        };

        while (unvisited.length > 0) {
          const currCoords = coordsMap.get(current.cus_uuid!)!;
          let nearestIdx = 0;
          let minDist = Infinity;

          for (let i = 0; i < unvisited.length; i++) {
            const targetCoords = coordsMap.get(unvisited[i].cus_uuid!)!;
            const dist = getDistance(currCoords.lat, currCoords.lng, targetCoords.lat, targetCoords.lng);
            if (dist < minDist) {
              minDist = dist;
              nearestIdx = i;
            }
          }

          current = unvisited.splice(nearestIdx, 1)[0];
          optimized.push(current);
        }

        // Los clientes sin ubicación se añaden al final de la ruta
        this.customers = [...optimized, ...nonLocatable];
        this.reassignOrderValues();
        this.isLoading = false;

        this._messageService.success("Optimizado", `Se optimizó la secuencia de ${locatable.length} clientes geolocalizados.`);
      },
      error: (err) => {
        console.error('Error fetching addresses coordinates:', err);
        this.isLoading = false;
        this._messageService.error("Error", "No se pudieron obtener las coordenadas para realizar la optimización.");
      }
    });
  }
}
