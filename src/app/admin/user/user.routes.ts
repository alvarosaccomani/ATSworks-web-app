import { Routes } from '@angular/router';

import { UserLayoutComponent } from './user-layout/user-layout.component';
import { NoCompanyComponent } from './no-company/no-company.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { RoutesComponent } from './routes/routes.component';
import { RouteComponent } from './route/route.component';
import { CustomersComponent } from './customers/customers.component';
import { CustomerComponent } from './customer/customer.component';
import { CustomersOrderComponent } from './customers-order/customers-order.component';
import { CustomerWorksComponent } from './customer-works/customer-works.component';
import { AddressComponent } from './address/address.component';
import { ModelsItemsComponent } from './models-items/models-items.component';
import { ModelItemComponent } from './model-item/model-item.component';
import { WorksComponent } from './works/works.component';
import { PendingWorksComponent } from './pending-works/pending-works.component';
import { WorkComponent } from './work/work.component';
import { WorksOrderComponent } from './works-order/works-order.component';
import { WorkScheduleComponent } from './work-schedule/work-schedule.component';
import { MassiveWorksComponent } from './massive-works/massive-works.component';
import { MapWorksComponent } from './map-works/map-works.component';
import { UserWorksComponent } from './user-works/user-works.component';
import { WorkSheetComponent } from './work-sheet/work-sheet.component';
import { WorkSheetViewComponent } from './work-sheet-view/work-sheet-view.component';
import { CompanyProfileComponent } from './company-profile/company-profile.component';

export const USER_ROUTES: Routes = [
    {
        path: '',
        component: UserLayoutComponent,
        children: [
            { path: 'no-company', component: NoCompanyComponent },
            { path: 'dashboard', component: DashboardComponent },
            { path: 'routes', component: RoutesComponent },
            { path: 'route/:rou_uuid', component: RouteComponent },
            { path: 'customers', component: CustomersComponent },
            { path: 'customer/:cus_uuid', component: CustomerComponent },
            { path: 'customers-order', component: CustomersOrderComponent },
            { path: 'customer-works', component: CustomerWorksComponent },
            { path: 'address/:cus_uuid/:adr_uuid/:cus_subscriptionplanbycustomer', component: AddressComponent },
            { path: 'models-items', component: ModelsItemsComponent },
            { path: 'model-item/:itm_uuid/:cmpitm_uuid/:mitm_uuid', component: ModelItemComponent },
            { path: 'works', component: WorksComponent },
            { path: 'pending-works', component: PendingWorksComponent },
            { path: 'work/:wrk_uuid', component: WorkComponent },
            { path: 'works-order', component: WorksOrderComponent },
            { path: 'work-schedule', component: WorkScheduleComponent },
            { path: 'massive-works', component: MassiveWorksComponent },
            { path: 'map-works', component: MapWorksComponent },
            { path: 'user-works', component: UserWorksComponent },
            { path: 'work-sheet/:wrk_uuid', component: WorkSheetComponent },
            { path: 'work-sheet-view/:wrk_uuid', component: WorkSheetViewComponent },
            { path: 'company-profile/:cmp_uuid', component: CompanyProfileComponent },
            {
                path: 'budgets',
                loadComponent: () =>
                    import('./budgets/budgets.component').then(
                        (m) => m.BudgetsComponent
                    )
            },
            {
                path: 'budget/new',
                loadComponent: () =>
                    import('./budgets/budget-editor/budget-editor.component').then(
                        (m) => m.BudgetEditorComponent
                    )
            },
            {
                path: 'budget/:bud_uuid',
                loadComponent: () =>
                    import('./budgets/budget-editor/budget-editor.component').then(
                        (m) => m.BudgetEditorComponent
                    )
            },
            {
                path: 'budget-catalog',
                loadComponent: () =>
                    import('./budgets/budget-catalog/budget-catalog.component').then(
                        (m) => m.BudgetCatalogComponent
                    )
            },
            {
                path: 'budget-catalog/pvc-mapping',
                loadComponent: () =>
                    import('./budget-catalog/pvc-mapping/pvc-mapping.component').then(
                        (m) => m.PvcMappingComponent
                    )
            },
            {
                path: 'budget-item/new',
                loadComponent: () =>
                    import('./budgets/budget-item-form/budget-item-form.component').then(
                        (m) => m.BudgetItemFormComponent
                    )
            },
            {
                path: 'budget-item/:bcat_uuid',
                loadComponent: () =>
                    import('./budgets/budget-item-form/budget-item-form.component').then(
                        (m) => m.BudgetItemFormComponent
                    )
            }
        ]
    }
];