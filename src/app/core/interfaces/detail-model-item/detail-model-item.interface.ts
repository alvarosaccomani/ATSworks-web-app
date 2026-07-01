import { GroupDetailModelItemInterface } from "../group-detail-model-item"

export interface DetailModelItemInterface {
    cmp_uuid: string | null,
    itm_uuid: string | null,
    cmpitm_uuid: string | null,
    mitm_uuid: string | null,
    dmitm_uuid: string | null,
	dmitm_key: string | null,
	dmitm_name: string | null,
	dmitm_description: string | null,
	dtp_uuid: string | null,
	dmitm_arrayvalues: string | null,
	dmitm_defaultvalue: string | null,
	dmitm_order: string | null,
	gdmitm_uuid: string | null,
	gdmitm: GroupDetailModelItemInterface | null,
	mety_uuid?: string | null,
	dmitm_isdashboard?: boolean | null,
	dmitm_active: boolean | null,
	dmitm_createdat: Date | null,
    dmitm_updatedat: Date | null
}