"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { io } from "socket.io-client";
import analyticsApis from "@/apis/analytics.api";
import ENV_CONFIG from "@/config";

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

  // Kết nối Socket.IO thời gian thực để đếm số khách đang online (không cần đăng nhập)
  React.useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    const socket = io(`${ENV_CONFIG.NEXT_PUBLIC_API_URL}/analytics`, {
      auth: { visitorId },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}
