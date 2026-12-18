import type { Metadata } from "next";
import { LoginView } from "@/components/admin/login-view";

export const metadata: Metadata = { title: "Нэвтрэх" };

export default function Page() {
  return <LoginView />;
}
