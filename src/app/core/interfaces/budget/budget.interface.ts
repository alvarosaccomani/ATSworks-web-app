import { CustomerInterface } from '../customer';
import { AddressInterface } from '../address';
import { WorkInterface } from '../work';

export type BudgetType = 'PRESUPUESTO' | 'REMITO';
export type BudgetStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'REJECTED';
export type BudgetItemCategory = 'MATERIAL' | 'LABOR' | 'OTHER';
export type BudgetItemHighlight = 'none' | 'amber' | 'rose';
export type BudgetCalculatorKey = 'generic' | 'pvc_ceiling' | string;

export interface BudgetMetadata {
  schemaVersion: number;
  [key: string]: any;
}

export interface BudgetCatalogItem {
  cmp_uuid: string;
  bcat_uuid: string;
  bcat_cod: string;
  bcat_name: string;
  bcat_detail: string | null;
  bcat_category: BudgetItemCategory;
  bcat_unit: string;
  bcat_billingfactor: number;
  bcat_unitprice: number;
  bcat_costprice?: number;
  bcat_calculatorkey: BudgetCalculatorKey;
  bcat_active: boolean;
  bcat_createdat?: string | Date | null;
  bcat_updatedat?: string | Date | null;
}

export interface BudgetItem {
  cmp_uuid?: string;
  bud_uuid?: string;
  budi_uuid?: string;
  bcat_uuid?: string | null;
  budi_name: string;
  budi_detail: string | null;
  budi_category: BudgetItemCategory;
  budi_quantity: number;
  budi_unit: string;
  budi_billingfactor: number;
  budi_unitprice: number;
  budi_costprice?: number;
  budi_subtotal: number;
  budi_highlight: BudgetItemHighlight;
  budi_order: number;
}

export interface Budget {
  cmp_uuid: string;
  bud_uuid?: string;
  bud_number: string;
  bud_type: BudgetType;
  bud_status: BudgetStatus;
  bud_title: string;
  bud_date: string;
  bud_validuntil: string | null;
  cus_uuid?: string | null;
  adr_uuid?: string | null;
  wrk_uuid?: string | null;
  bud_customername: string;
  bud_customercontact: string | null;
  bud_notes: string | null;
  bud_calculatorkey: BudgetCalculatorKey;
  bud_metadata: BudgetMetadata;
  bud_total: number;
  bud_deposit: number;
  bud_balance: number;
  bud_createdat?: string | Date | null;
  bud_updatedat?: string | Date | null;
  items?: BudgetItem[];
  cus?: CustomerInterface | null;
  adr?: AddressInterface | null;
  wrk?: WorkInterface | null;
}

export interface BudgetResults {
  success: boolean;
  message?: string;
  data: Budget[];
  totalPages?: number;
  totalItems?: number;
  currentPage?: number;
  perPage?: number;
}

export interface BudgetCatalogResults {
  success: boolean;
  message?: string;
  data: BudgetCatalogItem[];
  totalPages?: number;
  totalItems?: number;
  currentPage?: number;
  perPage?: number;
}

export type BudgetHistoryAction =
  | 'CREATED'
  | 'STATUS_CHANGED'
  | 'CONVERTED_TO_WORK'
  | string;

export interface BudgetHistoryItem {
  cmp_uuid: string;
  bud_uuid: string;
  budh_uuid: string;
  usr_uuid?: string | null;
  budh_action: BudgetHistoryAction;
  budh_fromstatus?: BudgetStatus | null;
  budh_tostatus?: BudgetStatus | null;
  budh_note?: string | null;
  budh_createdat?: string | Date | null;
  usr?: {
    usr_uuid?: string;
    usr_name?: string;
    usr_surname?: string;
    usr_email?: string;
  } | null;
}
