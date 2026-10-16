'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">atsworks-web-app documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search">
    <input type="text" placeholder="Escribe para buscar">
    <button type="button"
        class="search-input-clear"
        aria-label="Clear search"
        data-search-input-clear>&times;</button>
</div>
` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Comenzando</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Descripción general
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        Léeme
                                </a>
                            </li>
                        <li class="link">
                            <a href="license.html"  data-type="chapter-link">
                                <span class="icon ion-ios-paper"></span>LICENSE
                            </a>
                        </li>
                                <li class="link">
                                    <a href="architecture.html" data-type="chapter-link">
                                        <span class="icon ion-ios-git-branch"></span>Arquitectura
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencias
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Propiedades
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter additional">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#additional-pages"'
                            : 'data-bs-target="#xs-additional-pages"' }>
                            <span class="icon ion-ios-book"></span>
                            <span>Additional documentation</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="additional-pages"' : 'id="xs-additional-pages"' }>
                                    <li class="link ">
                                        <a href="additional-documentation/01.-autenticación-y-control-de-acceso.html" data-type="entity-link" data-context-id="additional">01. Autenticación y Control de Acceso</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/02.-dashboard-y-métricas-en-tiempo-real.html" data-type="entity-link" data-context-id="additional">02. Dashboard y Métricas en Tiempo Real</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/03.-gestión-integral-de-órdenes-de-trabajo.html" data-type="entity-link" data-context-id="additional">03. Gestión Integral de Órdenes de Trabajo</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/04.-hoja-de-trabajo-y-operaciones-de-campo.html" data-type="entity-link" data-context-id="additional">04. Hoja de Trabajo y Operaciones de Campo</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/05.-mapa-interactivo-y-ruteo-geográfico.html" data-type="entity-link" data-context-id="additional">05. Mapa Interactivo y Ruteo Geográfico</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/06.-clientes,-direcciones-y-recorridos.html" data-type="entity-link" data-context-id="additional">06. Clientes, Direcciones y Recorridos</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/07.-portal-de-autoservicio-para-clientes.html" data-type="entity-link" data-context-id="additional">07. Portal de Autoservicio para Clientes</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/08.-administración-del-sistema-y-seguridad.html" data-type="entity-link" data-context-id="additional">08. Administración del Sistema y Seguridad</a>
                                    </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Componentes</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/AddressComponent.html" data-type="entity-link" >AddressComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AppComponent.html" data-type="entity-link" >AppComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ApplicationLayoutComponent.html" data-type="entity-link" >ApplicationLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AuthLayoutComponent.html" data-type="entity-link" >AuthLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CameraComponent.html" data-type="entity-link" >CameraComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CompanyProfileComponent.html" data-type="entity-link" >CompanyProfileComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CompanySettingsComponent.html" data-type="entity-link" >CompanySettingsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomerComponent.html" data-type="entity-link" >CustomerComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomerLayoutComponent.html" data-type="entity-link" >CustomerLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomersComponent.html" data-type="entity-link" >CustomersComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomersOrderComponent.html" data-type="entity-link" >CustomersOrderComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomerWorksComponent.html" data-type="entity-link" >CustomerWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CustomerWorksComponent-1.html" data-type="entity-link" >CustomerWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DashboardComponent.html" data-type="entity-link" >DashboardComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/DynamicTableComponent.html" data-type="entity-link" >DynamicTableComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/HeaderComponent.html" data-type="entity-link" >HeaderComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ImageComponent.html" data-type="entity-link" >ImageComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ItemComponent.html" data-type="entity-link" >ItemComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ItemsComponent.html" data-type="entity-link" >ItemsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LoginComponent.html" data-type="entity-link" >LoginComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MapPickerComponent.html" data-type="entity-link" >MapPickerComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MapWorksComponent.html" data-type="entity-link" >MapWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MassiveWorksComponent.html" data-type="entity-link" >MassiveWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MenuItemComponent.html" data-type="entity-link" >MenuItemComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MenuItemsComponent.html" data-type="entity-link" >MenuItemsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MetricsTypesComponent.html" data-type="entity-link" >MetricsTypesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MetricTypeComponent.html" data-type="entity-link" >MetricTypeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ModelItemComponent.html" data-type="entity-link" >ModelItemComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ModelsItemsComponent.html" data-type="entity-link" >ModelsItemsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/MultiStepComponent.html" data-type="entity-link" >MultiStepComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/NavBarComponent.html" data-type="entity-link" >NavBarComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/NoCompanyComponent.html" data-type="entity-link" >NoCompanyComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PageNavTabsComponent.html" data-type="entity-link" >PageNavTabsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PaginationComponent.html" data-type="entity-link" >PaginationComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PendingWorksComponent.html" data-type="entity-link" >PendingWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PermissionComponent.html" data-type="entity-link" >PermissionComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PermissionsComponent.html" data-type="entity-link" >PermissionsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ResourceModuleComponent.html" data-type="entity-link" >ResourceModuleComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ResourcesModulesComponent.html" data-type="entity-link" >ResourcesModulesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RolPermissionComponent.html" data-type="entity-link" >RolPermissionComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RolPermissionsComponent.html" data-type="entity-link" >RolPermissionsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RouteComponent.html" data-type="entity-link" >RouteComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RoutesComponent.html" data-type="entity-link" >RoutesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SideBarComponent.html" data-type="entity-link" >SideBarComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SsoCallbackComponent.html" data-type="entity-link" >SsoCallbackComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UpdateNotificationComponent.html" data-type="entity-link" >UpdateNotificationComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserComponent.html" data-type="entity-link" >UserComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserComponent-1.html" data-type="entity-link" >UserComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserLayoutComponent.html" data-type="entity-link" >UserLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserRolesCompanySettingsComponent.html" data-type="entity-link" >UserRolesCompanySettingsComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UsersComponent.html" data-type="entity-link" >UsersComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserWorksComponent.html" data-type="entity-link" >UserWorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorkComponent.html" data-type="entity-link" >WorkComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorkScheduleComponent.html" data-type="entity-link" >WorkScheduleComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorksComponent.html" data-type="entity-link" >WorksComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorkSheetComponent.html" data-type="entity-link" >WorkSheetComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorkSheetViewComponent.html" data-type="entity-link" >WorkSheetViewComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/WorksOrderComponent.html" data-type="entity-link" >WorksOrderComponent</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#directives-links"' :
                                'data-bs-target="#xs-directives-links"' }>
                                <span class="icon ion-md-code-working"></span>
                                <span>Directivas</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="directives-links"' : 'id="xs-directives-links"' }>
                                <li class="link">
                                    <a href="directives/HasPermissionDirective.html" data-type="entity-link" >HasPermissionDirective</a>
                                </li>
                            </ul>
                        </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Inyectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/AddressesService.html" data-type="entity-link" >AddressesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AppMenusService.html" data-type="entity-link" >AppMenusService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AppPermissionsService.html" data-type="entity-link" >AppPermissionsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AuthService.html" data-type="entity-link" >AuthService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CompaniesService.html" data-type="entity-link" >CompaniesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CompaniesSettingsService.html" data-type="entity-link" >CompaniesSettingsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CompanyItemsService.html" data-type="entity-link" >CompanyItemsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ConnectionService.html" data-type="entity-link" >ConnectionService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CustomersService.html" data-type="entity-link" >CustomersService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/DashboardsService.html" data-type="entity-link" >DashboardsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/DataTypesService.html" data-type="entity-link" >DataTypesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/DetailModelItemsService.html" data-type="entity-link" >DetailModelItemsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GeocoderService.html" data-type="entity-link" >GeocoderService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GlobalService.html" data-type="entity-link" >GlobalService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/GroupDetailModelItemsService.html" data-type="entity-link" >GroupDetailModelItemsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ItemsService.html" data-type="entity-link" >ItemsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/MenuService.html" data-type="entity-link" >MenuService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/MessageService.html" data-type="entity-link" >MessageService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/MetricsTypesService.html" data-type="entity-link" >MetricsTypesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ModelItemsService.html" data-type="entity-link" >ModelItemsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PaymentMethodsService.html" data-type="entity-link" >PaymentMethodsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PermissionsService.html" data-type="entity-link" >PermissionsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PouchdbService.html" data-type="entity-link" >PouchdbService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ResourcesModulesService.html" data-type="entity-link" >ResourcesModulesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ResourcesTypesService.html" data-type="entity-link" >ResourcesTypesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RolesService.html" data-type="entity-link" >RolesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RolPermissionsService.html" data-type="entity-link" >RolPermissionsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RouteService.html" data-type="entity-link" >RouteService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RoutesService.html" data-type="entity-link" >RoutesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SessionService.html" data-type="entity-link" >SessionService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SettingsStateService.html" data-type="entity-link" >SettingsStateService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SharedDataService.html" data-type="entity-link" >SharedDataService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SocketService.html" data-type="entity-link" >SocketService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SubscriptionPlansService.html" data-type="entity-link" >SubscriptionPlansService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UpdateService.html" data-type="entity-link" >UpdateService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserRolesCompanyService.html" data-type="entity-link" >UserRolesCompanyService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserRolesCompanySettingsService.html" data-type="entity-link" >UserRolesCompanySettingsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UsersService.html" data-type="entity-link" >UsersService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ValidationService.html" data-type="entity-link" >ValidationService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WorksAttachmentsService.html" data-type="entity-link" >WorksAttachmentsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WorksDetailsService.html" data-type="entity-link" >WorksDetailsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WorksHistoryService.html" data-type="entity-link" >WorksHistoryService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WorksService.html" data-type="entity-link" >WorksService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/WorkStatesService.html" data-type="entity-link" >WorkStatesService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#guards-links"' :
                            'data-bs-target="#xs-guards-links"' }>
                            <span class="icon ion-ios-lock"></span>
                            <span>Guardias</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="guards-links"' : 'id="xs-guards-links"' }>
                            <li class="link">
                                <a href="guards/roleGuard.html" data-type="entity-link" >roleGuard</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/AddressInterface.html" data-type="entity-link" >AddressInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/AddressResults.html" data-type="entity-link" >AddressResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/AuthenticationInterface.html" data-type="entity-link" >AuthenticationInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Cliente.html" data-type="entity-link" >Cliente</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanyInterface.html" data-type="entity-link" >CompanyInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanyItemInterface.html" data-type="entity-link" >CompanyItemInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanyItemResults.html" data-type="entity-link" >CompanyItemResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanyResults.html" data-type="entity-link" >CompanyResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanySettingInterface.html" data-type="entity-link" >CompanySettingInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanySettingResults.html" data-type="entity-link" >CompanySettingResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CustomerInterface.html" data-type="entity-link" >CustomerInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CustomerResults.html" data-type="entity-link" >CustomerResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DashboardInterface.html" data-type="entity-link" >DashboardInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DashboardItem.html" data-type="entity-link" >DashboardItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DashboardResults.html" data-type="entity-link" >DashboardResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DataTypeInterface.html" data-type="entity-link" >DataTypeInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DataTypeResults.html" data-type="entity-link" >DataTypeResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DetailModelItemInterface.html" data-type="entity-link" >DetailModelItemInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DetailModelItemResults.html" data-type="entity-link" >DetailModelItemResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/FullAddress.html" data-type="entity-link" >FullAddress</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/GeocodingResult.html" data-type="entity-link" >GeocodingResult</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/GroupDetailModelItemInterface.html" data-type="entity-link" >GroupDetailModelItemInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/GroupDetailModelItemResults.html" data-type="entity-link" >GroupDetailModelItemResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ItemInterface.html" data-type="entity-link" >ItemInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ItemResults.html" data-type="entity-link" >ItemResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MapStyleOption.html" data-type="entity-link" >MapStyleOption</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MenuInterface.html" data-type="entity-link" >MenuInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MenuItem.html" data-type="entity-link" >MenuItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MenuResults.html" data-type="entity-link" >MenuResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MessageConfig.html" data-type="entity-link" >MessageConfig</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MetricTypeInterface.html" data-type="entity-link" >MetricTypeInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MetricTypeResults.html" data-type="entity-link" >MetricTypeResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ModelItemInterface.html" data-type="entity-link" >ModelItemInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ModelItemResults.html" data-type="entity-link" >ModelItemResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/NominatimResult.html" data-type="entity-link" >NominatimResult</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PaymentMethodInterface.html" data-type="entity-link" >PaymentMethodInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PaymentMethodResults.html" data-type="entity-link" >PaymentMethodResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PermissionInterface.html" data-type="entity-link" >PermissionInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PermissionResults.html" data-type="entity-link" >PermissionResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Recorrido.html" data-type="entity-link" >Recorrido</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ResourceModuleInterface.html" data-type="entity-link" >ResourceModuleInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ResourceModuleResults.html" data-type="entity-link" >ResourceModuleResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ResourceTypeInterface.html" data-type="entity-link" >ResourceTypeInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ResourceTypeResults.html" data-type="entity-link" >ResourceTypeResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RolInterface.html" data-type="entity-link" >RolInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RolPermissionInterface.html" data-type="entity-link" >RolPermissionInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RolPermissionResults.html" data-type="entity-link" >RolPermissionResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RolResults.html" data-type="entity-link" >RolResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RouteInterface.html" data-type="entity-link" >RouteInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RouteResults.html" data-type="entity-link" >RouteResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SelectedLocation.html" data-type="entity-link" >SelectedLocation</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SessionData.html" data-type="entity-link" >SessionData</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SubscriptionPlanInterface.html" data-type="entity-link" >SubscriptionPlanInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SubscriptionPlanResults.html" data-type="entity-link" >SubscriptionPlanResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TableColumn.html" data-type="entity-link" >TableColumn</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserInterface.html" data-type="entity-link" >UserInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserResults.html" data-type="entity-link" >UserResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserRolCompanyInterface.html" data-type="entity-link" >UserRolCompanyInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserRolCompanyResults.html" data-type="entity-link" >UserRolCompanyResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserRolCompanySettingInterface.html" data-type="entity-link" >UserRolCompanySettingInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserRolCompanySettingResults.html" data-type="entity-link" >UserRolCompanySettingResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkAttachmentInterface.html" data-type="entity-link" >WorkAttachmentInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkAttachmentResults.html" data-type="entity-link" >WorkAttachmentResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkDetailInterface.html" data-type="entity-link" >WorkDetailInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkDetailResults.html" data-type="entity-link" >WorkDetailResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkHistoryInterface.html" data-type="entity-link" >WorkHistoryInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkHistoryResults.html" data-type="entity-link" >WorkHistoryResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkInterface.html" data-type="entity-link" >WorkInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkResults.html" data-type="entity-link" >WorkResults</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkStateInterface.html" data-type="entity-link" >WorkStateInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/WorkStateResults.html" data-type="entity-link" >WorkStateResults</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscelánea</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Alias de tipo</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Rutas</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Cobertura de la documentación</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentación generada utilizando <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});
