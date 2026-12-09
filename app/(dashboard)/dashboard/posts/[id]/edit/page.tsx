import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostForm from "../../_components/post-form";

export const metadata: Metadata = {
  title: "Chỉnh Sửa Bài Viết | Dashboard Kệ Kim Phú",
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }
  return <PostForm postId={numericId} />;
}
