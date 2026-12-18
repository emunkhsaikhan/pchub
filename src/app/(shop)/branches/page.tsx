import type { Metadata } from "next";
import Link from "next/link";
import { CheckIcon, ClockIcon, StoreIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection, InfoText } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";

export const metadata: Metadata = {
  title: "Салбар",
  description: `PCHUB дэлгүүрийн хаяг, цагийн хуваарь. ${shopPolicy.hours}.`,
};

const link = "font-semibold underline-offset-2 hover:underline";

// PLACEHOLDER: the address and hours come from `shopPolicy`, which is itself a
// placeholder. PCHUB must give the real address, the hours and the list of
// other branches (the "(тодруулах)" line below).
export default function Page() {
  return (
    <InfoPage title="Салбар" lead="Захиалгаа дэлгүүрээс өөрөө очиж авч болно.">
      <InfoGrid>
        <InfoSection icon={<StoreIcon size={22} />} title="Төв дэлгүүр">
          <InfoList>
            <li>{shopPolicy.pickupAddress}</li>
            <li>{shopPolicy.hours}</li>
            <li>
              Утас: <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a>
            </li>
          </InfoList>
        </InfoSection>

        <InfoSection icon={<CheckIcon size={22} />} title="Очиж авах">
          <InfoList>
            <li>Онлайн захиалгаа төв дэлгүүрээс очиж авбал хүргэлтийн төлбөргүй.</li>
            <li>Захиалга бэлэн болмогц мессежээр мэдэгдэнэ.</li>
            <li>Иргэний үнэмлэх эсвэл захиалгын дугаараа үзүүлнэ үү.</li>
            <li>
              Дэлгэрэнгүйг <Link href="/delivery#pickup" className={link}>Хүргэлт ба төлбөр</Link>{" "}
              хуудаснаас үзнэ үү.
            </li>
          </InfoList>
        </InfoSection>

        <InfoSection icon={<ClockIcon size={22} />} title="Бусад салбар" wide>
          <InfoText>
            <p>Бусад салбарын хаяг, цагийн хуваарь: (тодруулах).</p>
            <p>
              Очихоосоо өмнө <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a>{" "}
              дугаарт залгаж лавлана уу.
            </p>
          </InfoText>
        </InfoSection>
      </InfoGrid>
    </InfoPage>
  );
}
