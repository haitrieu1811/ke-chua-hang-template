import type { Metadata } from "next";
import PostManager from "./_components/post-manager";

export const metadata: Metadata = {
  title: "Quản Lý Bài Viết & Tin Tức | Dashboard Kệ Kim Phú",
};

export default function DashboardPostsPage() {
  return <PostManager />;
}
