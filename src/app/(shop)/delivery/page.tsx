import type { Metadata } from "next";
import { ReturnIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection } from "@/components/site/info-page";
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
    <InfoPage title="Хүргэлт ба төлбөр">
      <InfoGrid>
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
      </InfoGrid>
    </InfoPage>
  );
}

function Section({
  children,
  ...section
}: Omit<React.ComponentProps<typeof InfoSection>, "children"> & { children: React.ReactNode }) {
  return (
    <InfoSection {...section}>
      <InfoList>{children}</InfoList>
    </InfoSection>
  );
}
