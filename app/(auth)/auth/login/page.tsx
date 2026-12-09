import type { Metadata } from "next";
import LoginForm from "./_components/login-form";

export const metadata: Metadata = {
  title: "Đăng Nhập Quản Trị | Kệ Kim Phú",
  description: "Đăng nhập vào bảng điều khiển quản trị hệ thống Kệ Kim Phú.",
};

export default function LoginPage() {
  return <LoginForm />;
}
