import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';
import { CompanyInterface } from '../../../core/interfaces/company';
import { MessageService } from '../../../core/services/message.service';
import { CompaniesService } from '../../../core/services/companies.service';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-company-profile',
  imports: [
    FormsModule,
    RouterLink,
    HeaderComponent,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule
  ],
  templateUrl: './company-profile.component.html',
  styleUrl: './company-profile.component.scss'
})
export class CompanyProfileComponent implements OnInit {

  public company!: CompanyInterface;
  public isLoading: boolean = false;
  public headerConfig: any = {};

  constructor(
    private _route: ActivatedRoute,
    private _location: Location,
    private _messageService: MessageService,
    private _companiesService: CompaniesService
  ) {
    this.isLoading = false;
    this.companyInit();
  }

  ngOnInit(): void {
    this._route.params.subscribe( (params) => {
      if(params['cmp_uuid'] && params['cmp_uuid'] != 'new') {
        this.headerConfig = {
          title: "ACTUALIZAR EMPRESA",
          description: "Actualizar la información de la empresa.",
          icon: "fas fa-building fa-fw"
        };
        this.company.cmp_uuid = params['cmp_uuid'];
        this.getCompanyById(this.company.cmp_uuid!);
      } else {
        this.headerConfig = {
          title: "NUEVA EMPRESA",
          description: "Registrar una nueva empresa en el sistema.",
          icon: "fas fa-plus fa-fw"
        };
      }
    });
  }

  public companyInit(): void {
    this.company = {
      cmp_uuid: 'new',
      cmp_name: null,
      cmp_address: null,
      cmp_phone: null,
      cmp_email: null,
      cmp_createdat: null,
      cmp_updatedat: null
    };
  }

  private getCompanyById(cmp_uuid: string): void {
    this._companiesService.getCompanyById(cmp_uuid).subscribe(
      (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.company = response.data;
        }
      },
      (error: any) => {
        console.error('Error fetching company details:', error);
      }
    );
  }

  private validate(): boolean {
    if(!this.company.cmp_name) {
      this._messageService.error(
        "Error", 
        "El nombre de empresa no puede estar vacio."
      );
      return false;
    }

    if(this.company.cmp_name.length > 150) {
      this._messageService.error(
        "Error", 
        "El nombre no puede superar los 150 caracteres."
      );
      return false;
    }

    if(this.company.cmp_phone && this.company.cmp_phone.length > 20) {
      this._messageService.error(
        "Error", 
        "El telefono no puede superar los 20 caracteres."
      );
      return false;
    }

    if(this.company.cmp_email && this.company.cmp_email.length > 100) {
      this._messageService.error(
        "Error", 
        "El email no puede superar los 100 caracteres."
      );
      return false;
    }

    return true;
  }

  private async updateCompany(formCompany: NgForm): Promise<void> {
    this.isLoading = true;
    this._companiesService.updateCompany(formCompany.form.value).subscribe(
      response => {
        this.isLoading = false;
        if(response.success) {
          this._messageService.success(
            "Informacion", 
            "La Empresa fue actualizada correctamente."
          );
        }
      },
      error => {
        this.isLoading = false;
        console.error('Error updating company:', error);
      }
    );
  }

  private async insertCompany(formCompany: NgForm): Promise<void> {
    this.isLoading = true;
    this._companiesService.saveCompany(formCompany.form.value).subscribe(
      response => {
        this.isLoading = false;
        if(response.success) {
          this._messageService.success(
            "Informacion", 
            "La Empresa fue agregada correctamente."
          );
        }
      },
      error => {
        this.isLoading = false;
        console.error('Error inserting company:', error);
        if(error != null && error.error && error.error.error) {
          this._messageService.error(
            "Error", 
            error.error.error
          );
        }
      }
    );
  }

  public onSaveCompany(formCompany: NgForm): void {
    if(this.validate()) {
      if(this.company.cmp_uuid && this.company.cmp_uuid != 'new') {
        this.updateCompany(formCompany);
      } else {
        this.insertCompany(formCompany);
      }
    }
  }

  public goBack(): void {
    this._location.back();
  }
}
