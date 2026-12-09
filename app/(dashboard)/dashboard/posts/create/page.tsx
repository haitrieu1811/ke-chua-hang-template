import type { Metadata } from "next";
import PostForm from "../_components/post-form";

export const metadata: Metadata = {
  title: "Viết Bài Mới | Dashboard Kệ Kim Phú",
};

export default function CreatePostPage() {
  return <PostForm />;
}
