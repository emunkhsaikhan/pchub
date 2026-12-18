import type { Metadata } from "next";
import Link from "next/link";
import { CartIcon, HeartIcon, ShieldIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection, InfoText } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Бидний тухай",
  description: "PCHUB: тоглоомын хэрэгсэл, компьютерийн эд анги, бэлэн PC худалдаалдаг дэлгүүр.",
};

const link = "font-semibold underline-offset-2 hover:underline";

// PLACEHOLDER: a draft written from what the site sells and the delivery page.
// PCHUB must confirm it and add its own story (history, team, address).
export default function Page() {
  return (
    <InfoPage
      title="Бидний тухай"
      lead="PCHUB бол тоглоомын хэрэгсэл, компьютерийн эд анги, бэлэн PC худалдаалдаг дэлгүүр."
    >
      <InfoGrid>
        <InfoSection icon={<HeartIcon size={22} />} title="Хэнд зориулсан">
          <InfoText>
            <p>
              Тоглоом тоглодог, компьютерээ шинэчлэх эсвэл шинээр угсрах гэж буй хүн бүрд зориулсан
              дэлгүүр.
            </p>
            <p>Ганц хулгана авах ч бай, бүтэн PC угсрах ч бай хэрэгтэй бараагаа нэг дороос сонгоно.</p>
          </InfoText>
        </InfoSection>

        <InfoSection icon={<CartIcon size={22} />} title="Юу худалдаалдаг">
          <InfoList>
            <li>Хулгана, гар, чихэвч, дэлгэц.</li>
            <li>PC-ийн эд анги: процессор, эх хавтан, санах ой, видео карт, SSD, тэжээл, хөргөлт, кейс.</li>
            <li>
              <Link href="/catalog/pc" className={link}>Бэлэн PC</Link>: урьдчилан угсарсан компьютер.
            </li>
            <li>
              <Link href="/build" className={link}>PC угсрах</Link>: эд ангиа өөрөө сонгоно. Хоорондоо
              тохирох эсэхийг систем шалгана.
            </li>
          </InfoList>
        </InfoSection>

        <InfoSection icon={<ShieldIcon size={22} />} title="Бидний амлалт" wide>
          <InfoList>
            <li>
              <b>Баталгаа</b>: бараа бүрийн баталгааны хугацаа барааны хуудсанд бичигдсэн. Баталгааны
              хугацаанд үйлдвэрийн гэмтэлтэй барааг засаж эсвэл сольж өгнө.
            </li>
            <li>
              <b>Хүргэлт</b>: Улаанбаатарт захиалснаас хойш {shopPolicy.deliveryTime}-т хүргэнэ.{" "}
              {formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш захиалга үнэгүй.
            </li>
            <li>
              <b>Буцаалт</b>: хүлээн авснаас хойш {shopPolicy.returnDays} хоногийн дотор, савлагаа,
              дагалдах хэрэгсэл бүрэн бол буцааж эсвэл сольж болно.
            </li>
            <li>
              Нөхцөлийг бүрэн эхээр нь{" "}
              <Link href="/delivery" className={link}>Хүргэлт ба төлбөр</Link> хуудаснаас үзнэ үү.
            </li>
            <li>
              Асуух зүйл байвал{" "}
              <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a> дугаарт залгах эсвэл{" "}
              <Link href="/contact" className={link}>Холбоо барих</Link> хуудсыг үзнэ үү.
            </li>
          </InfoList>
        </InfoSection>
      </InfoGrid>
    </InfoPage>
  );
}
