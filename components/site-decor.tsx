"use client";

import { useQuery } from "@tanstack/react-query";
import siteSettingApis from "@/apis/site-setting.api";
import ChristmasDecor from "@/components/christmas-decor";
import ClickBurstEffect from "@/components/click-burst-effect";
import KimPhuBirthdayDecor from "@/components/kim-phu-birthday-decor";
import MidAutumnDecor from "@/components/mid-autumn-decor";
import NationalDayDecor from "@/components/national-day-decor";
import ReunificationDecor from "@/components/reunification-decor";
import TetDecor from "@/components/tet-decor";
import { DecorMode } from "@/constants/decor";

export default function SiteDecor({ isDashboard = false }: { isDashboard?: boolean }) {
  const { data } = useQuery({
    queryKey: ["public-site-settings"],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  });

  if (isDashboard && !data?.payload?.showDecorInDashboard) {
    return null;
  }

  const mode = data?.payload?.decorMode ?? DecorMode.NONE;

  if (mode === DecorMode.NONE) return null;

  return (
    <>
      <ClickBurstEffect mode={mode} />
      {mode === DecorMode.CHRISTMAS && <ChristmasDecor isDashboard={isDashboard} />}
      {mode === DecorMode.TET && <TetDecor isDashboard={isDashboard} />}
      {mode === DecorMode.REUNIFICATION_30_4 && <ReunificationDecor isDashboard={isDashboard} />}
      {mode === DecorMode.MID_AUTUMN && <MidAutumnDecor isDashboard={isDashboard} />}
      {mode === DecorMode.NATIONAL_DAY_2_9 && <NationalDayDecor isDashboard={isDashboard} />}
      {mode === DecorMode.KIM_PHU_BIRTHDAY && <KimPhuBirthdayDecor isDashboard={isDashboard} />}
    </>
  );
}
