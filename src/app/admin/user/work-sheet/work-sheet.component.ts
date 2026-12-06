import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { MultiStepComponent } from '../../../shared/components/multi-step/multi-step.component';
import { CameraComponent } from '../../../shared/components/camera/camera.component';
import { WorkInterface } from '../../../core/interfaces/work';
import { WorkDetailInterface } from '../../../core/interfaces/work-detail';
import { WorkStateInterface } from '../../../core/interfaces/work-state';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { WorksService } from '../../../core/services/works.service';
import { WorksDetailsService } from '../../../core/services/works-details.service';
import { WorksAttachmentsService } from '../../../core/services/works-attachments.service';
import { WorkStatesService } from '../../../core/services/work-states.service';
import { PouchdbService } from '../../../core/services/pouchdb.service';
import { ConnectionService } from '../../../core/services/connection.service';
import { resolveWorkStateUuid } from '../../../core/utils/catalog-resolver';

import { NzSelectModule } from 'ng-zorro-antd/select';

/**
 * @description Componente interactivo de Hoja de Trabajo y parte de servicio técnico en campo.
 * Implementa un flujo estructurado en pasos secuenciales (`MultiStepComponent`), captura de evidencia fotográfica
 * inicial y final con cámara (`CameraComponent`), carga de especificaciones técnicas y mediciones,
 * y persistencia offline resiliente mediante `PouchdbService` con sincronización automática.
 */
@Component({
  selector: 'app-work-sheet',
  standalone: true,
  imports: [
    FormsModule,
    HeaderComponent,
    MultiStepComponent,
    CameraComponent,
    NzSelectModule
  ],
  templateUrl: './work-sheet.component.html',
  styleUrl: './work-sheet.component.scss'
})
export class WorkSheetComponent {
  private readonly destroyRef = inject(DestroyRef);

  public work: WorkInterface;
  public workStates: WorkStateInterface[] = [];
  public wrkd_worker: string = "";
  public initImage: string = "";
  public finishImage: string = "";
  public status: string = "";
  public isLoading: boolean = false;
  public workDetailsDetail: any;
  public workDetailsObservations: any;
  public fromSource: string = "works";
  public headerConfig: any = {
    title: "HOJA DE TRABAJO",
    description: "Ficha de Hoja de Trabajo.",
    icon: "fab fa-dashcube fa-fw"
  }
  public itemsStep: any;
  public step: any;

  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _sessionService: SessionService,
    private _messageService: MessageService,
    private _worksService: WorksService,
    private _worksDetailsService: WorksDetailsService,
    private _worksAttachmentsService: WorksAttachmentsService,
    private _workStatesService: WorkStatesService,
    private _pouchdbService: PouchdbService,
    private _connectionService: ConnectionService
  )
  {
    this.work = {
      cmp_uuid: null,
      wrk_uuid: 'new',
      adr_uuid: null,
      adr: null,
      wrk_description: null,
      wrk_workdate: new Date(),
      wrk_workdateinit: null,
      wrk_workdatefinish: null,
      wrks_uuid: null,
      wrks: null,
      wrk_user_uuid: null,
      wrk_user: null,
      wrk_operator_uuid1: null,
      wrk_operator1: null,
      wrk_operator_uuid2: null,
      wrk_operator2: null,
      wrk_operator_uuid3: null,
      wrk_operator3: null,
      wrk_operator_uuid4: null,
      wrk_operator4: null,
      wrk_customer: null,
      wrk_address: null,
      wrk_lat: null,
      wrk_lng: null,
      wrk_phone: null,
      twrk_uuid: null,
      wrk_route: null,
      itm_uuid: null,
      cmpitm_uuid: null,
      mitm_uuid: null,
      mitm: null,
      wrk_order: null,
      wrk_createdat: null,
      wrk_updatedat: null
    }
  }

  ngOnInit(): void {
    this.itemsStep = [
      {
        id: 1,
        icon: "",
        name: "initial_photo",
        caption: "Foto Inicial",
        title: "Foto Inicial",
        active: true,
        url: ""
      },
      {
        id: 2,
        icon: "",
        name: "work_detail",
        caption: "Detalle Trabajo",
        title: "Detalle Trabajo",
        active: false,
        url: ""
      },
      {
        id: 3,
        icon: "",
        name: "final_photo",
        caption: "Foto Final",
        title: "Foto Final",
        active: false,
        url: ""
      },
      {
        id: 4,
        icon: "",
        name: "work_observations",
        caption: "Observaciones",
        title: "Observaciones",
        active: false,
        url: ""
      }      
    ]

    this.step = this.itemsStep[0];

    this.work.cmp_uuid = this._sessionService.getCompany().cmp_uuid;
    this.wrkd_worker = `${this._sessionService.getIdentity().usr_name} ${this._sessionService.getIdentity().usr_surname}`;
    if (this._connectionService.isOnline() && this.work.cmp_uuid) {
      this._workStatesService.getWorkStates(this.work.cmp_uuid).subscribe({
        next: (response) => {
          this.workStates = response?.data || [];
        },
        error: (err) => {
          console.error('[WorkSheetComponent] Error al obtener estados de trabajo:', err);
        }
      });
    }
    this._route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe( (params) => {
      if(params['wrk_uuid'] != 'new') {
        this.work.wrk_uuid = params['wrk_uuid'];
        this.getWorkById(this.work.cmp_uuid!, params['wrk_uuid']);
      }
    });
    this._route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe( (params) => {
      if (params['from']) {
        this.fromSource = params['from'];
      }
    });
  }

  get isFormComplete(): boolean {
    // Verificamos que el arreglo no esté vacío primero
    if (!this.workDetailsDetail || this.workDetailsDetail.length === 0) {
      return false;
    }

    // .every() devuelve true solo si TODOS los elementos cumplen la condición
    return this.workDetailsDetail.every((item: any) => {
      // Si es booleano, siempre tiene valor (true/false), 
      // pero si es string, number o date, validamos que no esté vacío.
      if (item.dtp?.dtp_cod === 'boolean') {
        return item.wrkd_value !== null && item.wrkd_value !== undefined;
      }
      
      // Para el resto, verificamos que tenga contenido real
      return item.wrkd_value !== null && 
            item.wrkd_value !== undefined && 
            item.wrkd_value.toString().trim() !== '';
    });
  }

  private getWorkById(cmp_uuid: string, wrk_uuid: string): void {
    this._pouchdbService.getWork(wrk_uuid).then((localWork) => {
      if (localWork) {
        this.setWorkData(localWork);
        if (this._connectionService.isOnline()) {
          this.fetchWorkFromServer(cmp_uuid, wrk_uuid);
        }
      } else {
        this.fetchWorkFromServer(cmp_uuid, wrk_uuid);
      }
    }).catch((err) => {
      console.error('[PouchDB] Error al buscar localmente, cargando del servidor:', err);
      this.fetchWorkFromServer(cmp_uuid, wrk_uuid);
    });
  }

  private fetchWorkFromServer(cmp_uuid: string, wrk_uuid: string): void {
    this._worksService.getWorkById(cmp_uuid, wrk_uuid).subscribe(
      (response: any) => {
        if(response.success) {
          this._pouchdbService.saveWork(response.data).then(() => {
            this.setWorkData(response.data);
          });
        }
      },
      (error: any) => {
        console.error('[WorkSheetComponent] Error al obtener trabajo:', error);
      }
    );
  }

  private setWorkData(work: any): void {
    this.work = work;
    if(this.work.workDetails) {
      this.workDetailsDetail = this.work.workDetails.filter(e => e.wrkd_groupkey === 'work_detail');
      this.workDetailsObservations = this.work.workDetails.filter(e => e.wrkd_groupkey === 'work_observations');
    }
    if(this.work.workAttachments && this.work.workAttachments.length > 0) {
      this.initImage = (this.work.workAttachments[0].wrka_filepath ? this.work.workAttachments[0].wrka_filepath : "");
      if(this.work.workAttachments.length > 1) {
        this.finishImage = (this.work.workAttachments[1].wrka_filepath ? this.work.workAttachments[1].wrka_filepath : "");
      }
    }
  }

  public goToStep($event: any): void {
    this.step = $event;
  }

  public continue(): void {
    this.isLoading = true;
    this.step = this.itemsStep[this.step.index + 1];
    this.isLoading = false;
  }

  public onPhotoSaved(image: string) {
    switch(this.step.name) {
        case 'initial_photo': {
          if(image === this.initImage) {
            this.continue();
            return;
          }
          this.insertInitialPhoto(image);
          break;
        }
        case 'final_photo':
          if(image === this.finishImage) {
            this.continue();
            return;
          }
          this.insertFinalPhoto(image);
          break;
      }
  }

  public parseValidDate(input: string | number | Date): Date | null {
    const date = new Date(input);
    return isNaN(date.getTime()) ? null : date;
  }

  public insertInitialPhoto(image: string) {
    this.work.wrk_workdateinit = new Date();
    this.work.wrk_workdatefinish = this.parseValidDate(this.work.wrk_workdatefinish!);

    const workAttachment = {
      cmp_uuid: this.work.cmp_uuid,
      wrk_uuid: this.work.wrk_uuid,
      wrka_uuid: 'temp_init_' + Date.now(),
      wrka_attachmenttype: 'imagen',
      wrka_filepath: image,
      wrka_createdat: new Date(),
      wrka_updatedat: new Date()
    };

    this._pouchdbService.addLocalWorkAttachment(this.work.wrk_uuid!, workAttachment).then(() => {
      this.setWorkData(this.work);
      this.continue();
    });

    this._pouchdbService.enqueue('update_work', {
      ...this.work,
      _id: undefined,
      _rev: undefined
    }, `work_${this.work.wrk_uuid}`);

    this._pouchdbService.enqueue('insert_attachment', {
      cmp_uuid: workAttachment.cmp_uuid,
      wrk_uuid: workAttachment.wrk_uuid,
      wrka_uuid: workAttachment.wrka_uuid,
      wrka_attachmenttype: workAttachment.wrka_attachmenttype,
      wrka_filepath: workAttachment.wrka_filepath,
      wrka_createdat: null,
      wrka_updatedat: null
    }, `attachment_init_${this.work.wrk_uuid}`);
  }

  public insertFinalPhoto(image: string) {
    this.work.wrk_workdatefinish = new Date();

    const workAttachment = {
      cmp_uuid: this.work.cmp_uuid,
      wrk_uuid: this.work.wrk_uuid,
      wrka_uuid: 'temp_final_' + Date.now(),
      wrka_attachmenttype: 'imagen',
      wrka_filepath: image,
      wrka_createdat: new Date(),
      wrka_updatedat: new Date()
    };

    this._pouchdbService.addLocalWorkAttachment(this.work.wrk_uuid!, workAttachment).then(() => {
      this.setWorkData(this.work);
      this.continue();
    });

    this._pouchdbService.enqueue('update_work', {
      ...this.work,
      _id: undefined,
      _rev: undefined
    }, `work_${this.work.wrk_uuid}`);

    this._pouchdbService.enqueue('insert_attachment', {
      cmp_uuid: workAttachment.cmp_uuid,
      wrk_uuid: workAttachment.wrk_uuid,
      wrka_uuid: workAttachment.wrka_uuid,
      wrka_attachmenttype: workAttachment.wrka_attachmenttype,
      wrka_filepath: workAttachment.wrka_filepath,
      wrka_createdat: null,
      wrka_updatedat: null
    }, `attachment_final_${this.work.wrk_uuid}`);
  }

  public findDetailModelItemArrayValues(key: string) {
    let values = this.work.mitm?.detailModelItems?.find((itm => itm.dmitm_key === key))?.dmitm_arrayvalues;
    let arrayValues = values?.split(",").map((el, index) => {
      return {
        id: index,
        value: el.trim()
      }
    });
    return arrayValues;
  }

  public onValueChangeInputText(event: Event, workDetail: WorkDetailInterface): void {
    this.updateWorkDetail(workDetail);
  }

  public onValueChangeInputCheck(event: Event, workDetail: WorkDetailInterface): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    workDetail.wrkd_value = isChecked ? 'true' : 'false';
    this.updateWorkDetail(workDetail);
  }

  public onValueChangeInputNumber(event: Event, workDetail: WorkDetailInterface): void {
    this.updateWorkDetail(workDetail);
  }

  public onValueChangeList(selected: string | null, workDetail: WorkDetailInterface): void {
    const selectedValue = this.findDetailModelItemArrayValues(workDetail.wrkd_key!)?.find(
      (itm: any) => itm.value === selected
    );
    if (selectedValue) {
      this.updateWorkDetail(workDetail);
      console.info(selectedValue);
    }
  }

  public updateWorkDetail(workDetail: WorkDetailInterface) {
    this.isLoading = true;
    workDetail.wrkd_worker = this.wrkd_worker;

    this._pouchdbService.updateLocalWorkDetail(this.work.wrk_uuid!, workDetail).then(() => {
      this.isLoading = false;
      this.status = 'success';
    });

    this._pouchdbService.enqueue('update_work_detail', workDetail, `detail_${workDetail.wrkd_uuid}`);
  }

  public goBack(): void {
    if (this.fromSource === 'user-works') {
      this._router.navigate(['/admin/user/user-works']);
    } else {
      this._router.navigate(['/admin/user/works']);
    }
  }

  public closeWork(): void {
    this.work.wrk_workdatefinish = new Date();
    const closedUuid = resolveWorkStateUuid(this.workStates, 'closed');
    this.work.wrks_uuid = closedUuid;

    const matchedState = this.workStates.find(
      (state) => state.wrks_uuid?.trim() === closedUuid
    );
    if (matchedState) {
      this.work.wrks = { ...matchedState };
    } else {
      this.work.wrks = {
        cmp_uuid: this.work.cmp_uuid,
        wrks_uuid: closedUuid,
        wrks_name: 'Cerrado',
        wrks_description: this.work.wrks?.wrks_description ?? null,
        wrks_bkcolor: this.work.wrks?.wrks_bkcolor ?? null,
        wrks_frcolor: this.work.wrks?.wrks_frcolor ?? null,
        wrks_createdat: this.work.wrks?.wrks_createdat ?? null,
        wrks_updatedat: this.work.wrks?.wrks_updatedat ?? null
      };
    }

    this._pouchdbService.saveWork(this.work).then(() => {
      this._messageService.success(
        "Informacion", 
        "El trabajo fue cerrado de manera correcta (guardado localmente)",
        () => {
          this.goBack();
        }
      );
    });

    this._pouchdbService.enqueue('update_work', {
      ...this.work,
      _id: undefined,
      _rev: undefined
    }, `work_${this.work.wrk_uuid}`);
  }

}
