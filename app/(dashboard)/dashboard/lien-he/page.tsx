import type { Metadata } from "next";
import ComingSoon from "../_components/coming-soon";

export const metadata: Metadata = {
  title: "Yêu Cầu Báo Giá | Dashboard Kệ Kim Phú",
};

export default function DashboardContactsPage() {
  return (
    <ComingSoon
      title="Yêu cầu báo giá"
      description="Chức năng tiếp nhận và theo dõi yêu cầu tư vấn, báo giá từ khách hàng hiện đang được phát triển."
    />
  );
}
