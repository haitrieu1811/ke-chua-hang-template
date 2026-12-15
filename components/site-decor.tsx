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

  const mode = data?.payload?.decorMode ?? DecorMode.NONE;
  const activeMode =
    isDashboard && !data?.payload?.showDecorInDashboard
      ? DecorMode.NONE
      : mode;

  if (activeMode === DecorMode.NONE) return null;

  return (
    <>
      <ClickBurstEffect mode={activeMode} />
      {activeMode === DecorMode.CHRISTMAS && <ChristmasDecor isDashboard={isDashboard} />}
      {activeMode === DecorMode.TET && <TetDecor isDashboard={isDashboard} />}
      {activeMode === DecorMode.REUNIFICATION_30_4 && <ReunificationDecor isDashboard={isDashboard} />}
      {activeMode === DecorMode.MID_AUTUMN && <MidAutumnDecor isDashboard={isDashboard} />}
      {activeMode === DecorMode.NATIONAL_DAY_2_9 && <NationalDayDecor isDashboard={isDashboard} />}
      {activeMode === DecorMode.KIM_PHU_BIRTHDAY && <KimPhuBirthdayDecor isDashboard={isDashboard} />}
    </>
  );
}
