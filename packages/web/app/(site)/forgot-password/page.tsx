import type { Metadata } from "next";
import { ResetPasswordView } from "@/components/auth/ResetPasswordView";

export const metadata: Metadata = {
  title: "找回密码 · FeelCurve",
  description: "通过邮箱验证码重设 FeelCurve 账号密码。",
  robots: { index: false },
  alternates: { canonical: "/forgot-password" },
};

export default function ForgotPasswordPage() {
  return <ResetPasswordView />;
}
