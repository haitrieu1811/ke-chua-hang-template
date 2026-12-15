import { DecorMode } from "@/constants/decor";
import http from "@/lib/http";

export type SiteSettingItem = {
  id: number;
  decorMode: DecorMode;
  showDecorInDashboard: boolean;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  hotlineNumber: string;
  hotlineText: string;
  zaloNumber: string;
  address: string;
  email: string;
  updatedAt: string;
};

export type UpdateSiteSettingBodyType = {
  decorMode?: DecorMode;
  showDecorInDashboard?: boolean;
  facebookUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  hotlineNumber?: string;
  hotlineText?: string;
  zaloNumber?: string;
  address?: string;
  email?: string;
};

const siteSettingApis = {
  get: () => http.get<SiteSettingItem>("site-settings"),

  updateDecorMode: (body: UpdateSiteSettingBodyType) =>
    http.put<SiteSettingItem>("site-settings/decor-mode", body),
};

export default siteSettingApis;
