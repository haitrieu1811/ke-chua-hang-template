"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import analyticsApis from "@/apis/analytics.api";

const VISITOR_ID_KEY = "kkp_visitor_id";

function getOrCreateVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return `v_${Date.now()}`;
  }
}

export default function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedRef = React.useRef<string>("");

  React.useEffect(() => {
    if (!pathname) return;
    const key = `${pathname}`;
    if (lastTrackedRef.current === key) return;
    lastTrackedRef.current = key;

    const timer = setTimeout(() => {
      const visitorId = getOrCreateVisitorId();
      analyticsApis
        .track({
          visitorId,
          path: pathname,
          title: document.title || undefined,
          referrer: document.referrer || undefined,
        })
        .catch(() => {
          // Bỏ qua lỗi mạng để không ảnh hưởng trải nghiệm người dùng
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [pathname]);

  // Gửi tín hiệu heartbeat mỗi 25s khi tab đang mở để đếm số khách đang online
  React.useEffect(() => {
    const sendHeartbeat = () => {
      if (document.hidden) return;
      const visitorId = getOrCreateVisitorId();
      analyticsApis.heartbeat(visitorId).catch(() => {});
    };

    const interval = setInterval(sendHeartbeat, 25 * 1000);
    const onVisibility = () => {
      if (!document.hidden) sendHeartbeat();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
