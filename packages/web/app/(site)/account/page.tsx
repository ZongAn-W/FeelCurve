import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = {
  title: "账号设置 · Account settings · FeelCurve",
  description: "管理 GitHub 关联和登录密码。Manage your GitHub link and sign-in password.",
  robots: { index: false, follow: false },
};

type AccountPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    error?: string | string[];
  }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const initialStatus =
    typeof params.status === "string" ? params.status : undefined;
  const initialError =
    typeof params.error === "string" ? params.error : undefined;

  return (
    <AccountView initialStatus={initialStatus} initialError={initialError} />
  );
}
