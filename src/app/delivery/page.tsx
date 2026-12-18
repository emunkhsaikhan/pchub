import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/catalog/catalog-page";
import { ReturnIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { contact, shopPolicy } from "@/data/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Хүргэлт ба төлбөр",
  description: `Улаанбаатарт ${formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш үнэгүй хүргэнэ. QPay, Storepay, дансаар төлнө.`,
};

// PLACEHOLDER: the terms below are a draft from the shop's public pages and
// competitors' common terms. Confirm every value with PCHUB before launch.
export default function Page() {
  return (
    <div className="shell flex flex-col gap-6 pt-6 md:gap-8 md:pt-8">
      <div className="flex flex-col gap-2">
        <Breadcrumbs items={[{ label: "Нүүр", href: "/" }, { label: "Хүргэлт ба төлбөр" }]} />
        <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.02em] md:text-[38px]">
          Хүргэлт ба төлбөр
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        <Section id="delivery" icon={<TruckIcon size={22} />} title="Хүргэлт">
          <li>
            Улаанбаатар хотод {formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш захиалга <b>үнэгүй</b>, бусад
            нь {formatPrice(shopPolicy.deliveryFee)}.
          </li>
          <li>Захиалснаас хойш {shopPolicy.deliveryTime}-т хүргэнэ. Өдөр бүр хүргэлттэй.</li>
          <li>Орон нутагт унаагаар илгээнэ; тээврийн төлбөрийг хүлээн авагч төлнө.</li>
          <li>Захиалгаар ирэх бараа тухайн барааны хуудсанд бичсэн хугацаанд ирнэ.</li>
        </Section>

        <Section id="pickup" icon={<StoreIcon size={22} />} title="Очиж авах">
          <li>{shopPolicy.pickupAddress}</li>
          <li>{shopPolicy.hours}</li>
          <li>Захиалга бэлэн болмогц мессежээр мэдэгдэнэ.</li>
        </Section>

        <Section id="payment" icon={<span className="font-mono text-sm font-bold">₮</span>} title="Төлбөр">
          <li>
            <b>QPay</b>: банкны аппаар QR уншуулж төлнө.
          </li>
          <li>
            <b>Storepay</b>: 4 хувааж, хүүгүй төлнө (өнөөдөр, 15, 30, 45 хоногийн дараа).
          </li>
          <li>
            <b>Дансаар</b>: гүйлгээний утгад захиалгын дугаараа бичнэ.
          </li>
          <li>Байгууллагад НӨАТ-ын баримт гаргаж өгнө.</li>
        </Section>

        <Section id="returns" icon={<ReturnIcon size={22} />} title="Буцаалт, солилт">
          <li>
            Хүлээн авснаас хойш {shopPolicy.returnDays} хоногийн дотор, савлагаа, дагалдах хэрэгсэл бүрэн
            бол буцааж эсвэл сольж болно.
          </li>
          <li>Үйлдвэрийн гэмтэлтэй бол хүргэлтийн зардлыг дэлгүүр хариуцна.</li>
          <li>Хэрэглэсэн, гэмтээсэн бараа буцаагдахгүй.</li>
        </Section>

        <Section id="warranty" icon={<ShieldIcon size={22} />} title="Баталгаа" wide>
          <li>Бараа бүрийн баталгааны хугацаа барааны хуудсанд бичигдсэн (ихэвчлэн 6–36 сар).</li>
          <li>Баталгааны хугацаанд үйлдвэрийн гэмтэлтэй барааг засаж эсвэл сольж өгнө.</li>
          <li>
            Асуух зүйл байвал <a href={`tel:${contact.phone}`} className="font-semibold">{contact.phone}</a>{" "}
            дугаарт залгана уу.
          </li>
        </Section>
      </div>
    </div>
  );
}

function Section({
  id,
  icon,
  title,
  wide,
  children,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`glass flex scroll-mt-32 flex-col gap-4 rounded-[28px] p-5 md:rounded-[36px] md:p-7 ${wide ? "md:col-span-2" : ""}`}
    >
      <h2 className="flex items-center gap-3 font-display text-xl font-bold tracking-[-0.02em]">
        <span className="grid size-10 place-items-center rounded-full bg-soft text-accent">{icon}</span>
        {title}
      </h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-teal">{children}</ul>
    </section>
  );
}
