"use client";

import { useQuery } from "@tanstack/react-query";
import siteSettingApis from "@/apis/site-setting.api";
import ChristmasDecor from "@/components/christmas-decor";
import KimPhuBirthdayDecor from "@/components/kim-phu-birthday-decor";
import MidAutumnDecor from "@/components/mid-autumn-decor";
import NationalDayDecor from "@/components/national-day-decor";
import ReunificationDecor from "@/components/reunification-decor";
import TetDecor from "@/components/tet-decor";
import { DecorMode } from "@/constants/decor";

export default function SiteDecor() {
  const { data } = useQuery({
    queryKey: ["public-site-settings"],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  });

  const mode = data?.payload?.decorMode ?? DecorMode.NONE;

  if (mode === DecorMode.CHRISTMAS) return <ChristmasDecor />;
  if (mode === DecorMode.TET) return <TetDecor />;
  if (mode === DecorMode.REUNIFICATION_30_4) return <ReunificationDecor />;
  if (mode === DecorMode.MID_AUTUMN) return <MidAutumnDecor />;
  if (mode === DecorMode.NATIONAL_DAY_2_9) return <NationalDayDecor />;
  if (mode === DecorMode.KIM_PHU_BIRTHDAY) return <KimPhuBirthdayDecor />;
  return null;
}
