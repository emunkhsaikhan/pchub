import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog/catalog-page";

export const metadata: Metadata = {
  title: "Бүх бараа",
  description: "Тоглоомын хэрэгсэл, бэлэн компьютер, эд анги. Үнэ, брэнд, үзүүлэлтээр шүүж хайна.",
};

export default function Page() {
  return <CatalogPage />;
}
