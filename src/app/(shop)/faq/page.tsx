import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BoltIcon, CartIcon, ChevronDownIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { InfoGrid, InfoPage, InfoSection } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Түгээмэл асуулт",
  description: "Захиалга, хүргэлт, төлбөр, баталгаа, буцаалт, PC угсралтын талаарх асуулт, хариулт.",
};

const link = "font-medium text-ink underline-offset-2 hover:underline";

// PLACEHOLDER: the answers are a draft that repeats the delivery page, the
// checkout and `shopPolicy`. Confirm every answer with PCHUB before launch.
export default function Page() {
  return (
    <InfoPage
      title="Түгээмэл асуулт"
      lead={
        <>
          Хариултаа олоогүй бол <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a>{" "}
          дугаарт залгана уу.
        </>
      }
    >
      <InfoGrid>
        <Group icon={<CartIcon size={22} />} title="Захиалга">
          <Question q="Хэрхэн захиалах вэ?">
            Бараагаа сагсанд хийж, нэр, утас, хаягаа бичээд төлбөрийн хэлбэрээ сонгоно. Захиалга
            баталгаажуулсны дараа захиалгын дугаар гарч ирнэ.
          </Question>
          <Question q="Захиалгаа хэрхэн хянах вэ?">
            Захиалгын төлөвийг <Link href="/orders/track" className={link}>Захиалга хянах</Link>{" "}
            хуудаснаас шалгана.
          </Question>
          <Question q="Бараа дууссан бол яах вэ?">
            Барааны хуудсан дээрх «Ирэхэд мэдэгдэх» товчийг дарж утасны дугаараа үлдээнэ. Бараа дахин
            ирэхэд мессежээр мэдэгдэнэ.
          </Question>
        </Group>

        <Group icon={<TruckIcon size={22} />} title="Хүргэлт">
          <Question q="Хүргэлт ямар үнэтэй вэ?">
            Улаанбаатар хотод {formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш захиалга үнэгүй, бусад нь{" "}
            {formatPrice(shopPolicy.deliveryFee)}. Дэлгүүрээс очиж авбал үнэгүй.
          </Question>
          <Question q="Хэзээ хүргэх вэ?">
            Захиалснаас хойш {shopPolicy.deliveryTime}-т хүргэнэ. Өдөр бүр хүргэлттэй. Захиалгаар ирэх
            бараа тухайн барааны хуудсанд бичсэн хугацаанд ирнэ.
          </Question>
          <Question q="Орон нутагт хүргэх үү?">
            Орон нутагт унаагаар илгээнэ. Тээврийн төлбөрийг хүлээн авагч төлнө.
          </Question>
          <Question q="Дэлгүүрээс очиж авч болох уу?">
            Болно. Хаяг: {shopPolicy.pickupAddress}. Цагийн хуваарь: {shopPolicy.hours}. Захиалга бэлэн
            болмогц мессежээр мэдэгдэнэ.
          </Question>
        </Group>

        <Group icon={<span className="font-mono text-sm font-bold">₮</span>} title="Төлбөр">
          <Question q="Ямар хэлбэрээр төлж болох вэ?">
            QPay, Storepay эсвэл дансаар шилжүүлж төлнө. Дансаар шилжүүлэхдээ гүйлгээний утгад захиалгын
            дугаараа бичнэ. Дэлгэрэнгүйг{" "}
            <Link href="/delivery#payment" className={link}>Хүргэлт ба төлбөр</Link> хуудаснаас үзнэ үү.
          </Question>
          <Question q="Storepay-ээр хэрхэн төлөх вэ?">
            Төлбөрөө 4 хувааж, хүүгүй төлнө: өнөөдөр, 15, 30, 45 хоногийн дараа.
          </Question>
          <Question q="НӨАТ-ын баримт авч болох уу?">Байгууллагад НӨАТ-ын баримт гаргаж өгнө.</Question>
        </Group>

        <Group icon={<ShieldIcon size={22} />} title="Баталгаа ба буцаалт">
          <Question q="Бараа баталгаатай юу?">
            Бараа бүрийн баталгааны хугацаа барааны хуудсанд бичигдсэн. Баталгааны хугацаанд үйлдвэрийн
            гэмтэлтэй барааг засаж эсвэл сольж өгнө.
          </Question>
          <Question q="Барааг буцааж болох уу?">
            Хүлээн авснаас хойш {shopPolicy.returnDays} хоногийн дотор, савлагаа, дагалдах хэрэгсэл бүрэн
            бол буцааж эсвэл сольж болно. Хэрэглэсэн, гэмтээсэн бараа буцаагдахгүй.
          </Question>
          <Question q="Гэмтэлтэй бараа ирвэл яах вэ?">
            <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a> дугаарт залгана уу.
            Үйлдвэрийн гэмтэлтэй бол хүргэлтийн зардлыг дэлгүүр хариуцна.
          </Question>
        </Group>

        <Group icon={<BoltIcon size={22} />} title="PC угсралт" wide>
          <Question q="PC-гээ өөрөө сонгож угсруулж болох уу?">
            Болно. <Link href="/build" className={link}>PC угсрах</Link> хэсэгт процессор, эх хавтан,
            санах ой, видео карт болон бусад эд ангиа сонгоно.
          </Question>
          <Question q="Эд ангиуд хоорондоо тохирох эсэхийг яаж мэдэх вэ?">
            Сокет, санах ойн төрөл, кейсний хэмжээ, тэжээлийн хүчийг систем шалгаж, тохирохгүй бол
            анхааруулна.
          </Question>
          <Question q="Угсралтыг хэн хийх вэ?">Угсралт, тохиргоог манай инженер хийж өгнө.</Question>
          <Question q="Бэлэн угсарсан PC байгаа юу?">
            Байгаа. <Link href="/catalog/pc" className={link}>Бэлэн PC</Link> ангиллаас сонгоно.
          </Question>
        </Group>
      </InfoGrid>
    </InfoPage>
  );
}

/** A section of questions, separated by hairlines instead of nested cards. */
function Group({ children, ...section }: React.ComponentProps<typeof InfoSection>) {
  return (
    <InfoSection {...section}>
      <div className="-my-2 flex flex-col">{children}</div>
    </InfoSection>
  );
}

/** One question. A native <details>, so it opens without JavaScript. */
function Question({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group border-b border-ink/8 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-sm font-medium transition-colors duration-150 ease-out hover:text-accent [&::-webkit-details-marker]:hidden">
        {q}
        <ChevronDownIcon
          size={16}
          className="shrink-0 text-mute transition-transform duration-200 ease-out group-open:rotate-180"
        />
      </summary>
      <p className="max-w-[70ch] pb-4 text-sm leading-relaxed text-mute">{children}</p>
    </details>
  );
}
