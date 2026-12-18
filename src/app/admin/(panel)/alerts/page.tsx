import type { Metadata } from "next";
import { AlertsView } from "@/components/admin/alerts-view";

export const metadata: Metadata = { title: "Бараа хүлээж буй хүмүүс" };

export default function Page() {
  return <AlertsView />;
}
