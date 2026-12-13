import { DecorMode } from "@/constants/decor";
import http from "@/lib/http";

export type SiteSettingItem = {
  id: number;
  decorMode: DecorMode;
  updatedAt: string;
};

const siteSettingApis = {
  get: () => http.get<SiteSettingItem>("site-settings"),

  updateDecorMode: (decorMode: DecorMode) =>
    http.put<SiteSettingItem>("site-settings/decor-mode", { decorMode }),
};

export default siteSettingApis;
