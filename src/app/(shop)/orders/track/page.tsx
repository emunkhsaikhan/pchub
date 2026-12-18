import { Suspense } from "react";
import type { Metadata } from "next";
import { TrackView } from "@/components/orders/track-view";
import { InfoPage } from "@/components/site/info-page";

export const metadata: Metadata = {
  title: "Захиалга хянах",
  description: "Захиалгын дугаар, утасны дугаараараа захиалгынхаа төлөвийг шалгана.",
};

export default function Page() {
  return (
    <InfoPage
      title="Захиалга хянах"
      lead="Захиалгын дугаар болон захиалахдаа өгсөн утасны дугаараа оруулаад төлөвийг нь шалгана."
    >
      <Suspense fallback={<div className="glass h-80 rounded-[28px] md:rounded-[36px]" />}>
        <TrackView />
      </Suspense>
    </InfoPage>
  );
}
