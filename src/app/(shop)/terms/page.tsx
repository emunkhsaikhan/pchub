import type { Metadata } from "next";
import Link from "next/link";
import { AlertIcon, CartIcon, ReturnIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Үйлчилгээний нөхцөл",
  description: "PCHUB-ээс захиалга хийх, төлбөр төлөх, хүргүүлэх, буцаах, баталгааны нөхцөл.",
};

const link = "font-semibold underline-offset-2 hover:underline";

// PLACEHOLDER: a plain-language draft built from the delivery page and
// `shopPolicy`; it is not legal advice. PCHUB must confirm every clause, fill
// the "(тодруулах)" line and add its legal name before launch.
export default function Page() {
  return (
    <InfoPage
      title="Үйлчилгээний нөхцөл"
      lead={
        <>
          PCHUB-ээс захиалга хийхэд дараах нөхцөл үйлчилнэ. Хүргэлт, төлбөрийн дэлгэрэнгүйг{" "}
          <Link href="/delivery" className="font-medium text-ink underline-offset-2 hover:underline">
            Хүргэлт ба төлбөр
          </Link>{" "}
          хуудаснаас үзнэ үү.
        </>
      }
    >
      <InfoGrid>
        <Section icon={<CartIcon size={22} />} title="Захиалга ба үнэ">
          <li>Сайт дээрх үнэ төгрөгөөр байна. Захиалга өгсөн үеийн үнэ хүчинтэй.</li>
          <li>Захиалга баталгаажуулсны дараа захиалгын дугаар гарч ирнэ.</li>
          <li>Төлбөр орсны дараа захиалга баталгаажна.</li>
          <li>Үнэ, үзүүлэлтэд алдаа гарсан бол бид тантай холбогдож тодруулна.</li>
        </Section>

        <Section icon={<span className="font-mono text-sm font-bold">₮</span>} title="Төлбөр">
          <li>QPay, Storepay эсвэл дансаар шилжүүлж төлнө.</li>
          <li>Storepay-ээр 4 хувааж, хүүгүй төлнө (өнөөдөр, 15, 30, 45 хоногийн дараа).</li>
          <li>Дансаар шилжүүлэхдээ гүйлгээний утгад захиалгын дугаараа бичнэ.</li>
          <li>Байгууллагад НӨАТ-ын баримт гаргаж өгнө.</li>
        </Section>

        <Section icon={<TruckIcon size={22} />} title="Хүргэлт">
          <li>
            Улаанбаатар хотод {formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш захиалга үнэгүй, бусад нь{" "}
            {formatPrice(shopPolicy.deliveryFee)}.
          </li>
          <li>Захиалснаас хойш {shopPolicy.deliveryTime}-т хүргэнэ.</li>
          <li>Орон нутагт унаагаар илгээнэ; тээврийн төлбөрийг хүлээн авагч төлнө.</li>
          <li>Захиалгаар ирэх бараа тухайн барааны хуудсанд бичсэн хугацаанд ирнэ.</li>
        </Section>

        <Section icon={<ReturnIcon size={22} />} title="Буцаалт">
          <li>
            Хүлээн авснаас хойш {shopPolicy.returnDays} хоногийн дотор, савлагаа, дагалдах хэрэгсэл бүрэн
            бол буцааж эсвэл сольж болно.
          </li>
          <li>Хэрэглэсэн, гэмтээсэн бараа буцаагдахгүй.</li>
          <li>Үйлдвэрийн гэмтэлтэй бол хүргэлтийн зардлыг дэлгүүр хариуцна.</li>
          <li>Буцаасан барааны төлбөрийг буцаан олгох хугацаа: (тодруулах).</li>
        </Section>

        <Section icon={<ShieldIcon size={22} />} title="Баталгаа">
          <li>Бараа бүрийн баталгааны хугацаа барааны хуудсанд бичигдсэн.</li>
          <li>Баталгааны хугацаанд үйлдвэрийн гэмтэлтэй барааг засаж эсвэл сольж өгнө.</li>
          <li>Буруу хэрэглээнээс үүссэн гэмтэл баталгаанд хамаарахгүй.</li>
        </Section>

        <Section icon={<AlertIcon size={22} />} title="Хариуцлага">
          <li>Барааны зураг, үзүүлэлтийг үнэн зөв оруулахыг хичээдэг. Зөрүү анзаарвал бидэнд мэдэгдэнэ үү.</li>
          <li>PC угсрах хэсгийн тохирлын шалгалт нь зөвлөмж юм. Угсралт, тохиргоог манай инженер хийж өгнө.</li>
          <li>Барааг зориулалтын бусаар ашигласнаас үүссэн хохирлыг дэлгүүр хариуцахгүй.</li>
          <li>
            Нөхцөл өөрчлөгдвөл энэ хуудсанд шинэчилнэ. Асуух зүйл байвал{" "}
            <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a> дугаарт залгана уу.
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
