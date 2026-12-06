export interface TypeWorkInterface {
  cmp_uuid: string | null;
  twrk_uuid: string | null;
  twrk_name: string | null;
  twrk_description: string | null;
  twrk_createdat?: Date | null;
  twrk_updatedat?: Date | null;
}

export interface TypeWorkResults {
  success?: boolean;
  message?: string;
  item?: number;
  itemOf?: number;
  numElements?: number;
  totalPages?: number;
  data: TypeWorkInterface[];
}
