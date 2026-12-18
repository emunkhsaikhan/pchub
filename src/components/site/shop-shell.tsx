import { Suspense, type ReactNode } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CompareTray } from "./compare-tray";
import { Footer } from "./footer";
import { Header } from "./header";
import { UtilityBar } from "./utility-bar";

/**
 * Everything around a storefront page: the info strip, header, footer, cart
 * drawer and compare tray. The admin has its own shell, so this wraps the
 * `(shop)` routes and the "page not found" page rather than the whole app.
 */
export function ShopShell({ children }: { children: ReactNode }) {
  return (
    <>
      <UtilityBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      {/* usePathname needs a boundary on routes with dynamic params. */}
      <Suspense fallback={null}>
        <CompareTray />
      </Suspense>
    </>
  );
}
