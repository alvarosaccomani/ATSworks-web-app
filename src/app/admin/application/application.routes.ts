import { Routes } from '@angular/router';

import { CompanySettingsComponent } from './company-settings/company-settings.component';
import { ResourcesModulesComponent } from './resources-modules/resources-modules.component';
import { ResourceModuleComponent } from './resource-module/resource-module.component';
import { PermissionsComponent } from './permissions/permissions.component';
import { PermissionComponent } from './permission/permission.component';
import { ApplicationLayoutComponent } from './application-layout/application-layout.component';
import { RolPermissionsComponent } from './rol-permissions/rol-permissions.component';
import { RolPermissionComponent } from './rol-permission/rol-permission.component';
import { MenuItemsComponent } from './menu-items/menu-items.component';
import { MenuItemComponent } from './menu-item/menu-item.component';
import { UsersComponent } from './users/users.component';
import { UserComponent } from './user/user.component';
import { UserRolesCompanySettingsComponent } from './user-roles-company-settings/user-roles-company-settings.component';
import { ItemsComponent } from './items/items.component';
import { ItemComponent } from './item/item.component';
import { MetricsTypesComponent } from './metrics-types/metrics-types.component';
import { MetricTypeComponent } from './metric-type/metric-type.component';
import { CompanyMenuComponent } from './company-menu/company-menu.component';

export const APPLICATION_ROUTES: Routes = [
    {
        path: '',
        component: ApplicationLayoutComponent,
        children: [
            { path: 'company-settings/:cmp_uuid', component: CompanySettingsComponent },
            { path: 'resources-modules', component: ResourcesModulesComponent},
            { path: 'resource-module/:remo_uuid', component: ResourceModuleComponent},
            { path: 'permissions', component: PermissionsComponent},
            { path: 'permission/:per_uuid', component: PermissionComponent},
            { path: 'rol-permissions', component: RolPermissionsComponent},
            { path: 'rol-permission/:rol_uuid/:per_uuid', component: RolPermissionComponent},
            { path: 'menu-items', component: MenuItemsComponent},
            { path: 'menu-item/:mnu_uuid', component: MenuItemComponent},
            { path: 'users', component: UsersComponent},
            { path: 'user/:usr_uuid', component: UserComponent},
            { path: 'user-roles-company-settings/:cmp_uuid/:usr_uuid/:rol_uuid', component: UserRolesCompanySettingsComponent },
            { path: 'items', component: ItemsComponent},
            { path: 'item/:itm_uuid', component: ItemComponent},
            { path: 'metrics-types', component: MetricsTypesComponent},
            { path: 'metric-type/:mety_uuid', component: MetricTypeComponent},
            { path: 'company-menu', component: CompanyMenuComponent },
            { path: 'company-menu/:cmp_uuid', component: CompanyMenuComponent }
        ]
    }
];