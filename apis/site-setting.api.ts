import { DecorMode } from "@/constants/decor";
import http from "@/lib/http";

export type SiteSettingItem = {
  id: number;
  decorMode: DecorMode;
  showDecorInDashboard: boolean;
  updatedAt: string;
};

const siteSettingApis = {
  get: () => http.get<SiteSettingItem>("site-settings"),

  updateDecorMode: (body: {
    decorMode?: DecorMode;
    showDecorInDashboard?: boolean;
  }) => http.put<SiteSettingItem>("site-settings/decor-mode", body),
};

export default siteSettingApis;
