import { UserRolCompanySettingInterface } from "./user-rol-company-setting.interface";

export interface UserRolCompanySettingResults {
    success: boolean;
    message: string;
    data?: UserRolCompanySettingInterface[];
    error?: string;
}
