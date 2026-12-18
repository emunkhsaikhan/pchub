import type { Metadata } from "next";
import { BellIcon, PhoneIcon, StoreIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection, InfoText } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";

export const metadata: Metadata = {
  title: "Ажлын байр",
  description: "PCHUB-ийн нээлттэй ажлын байрыг Facebook хуудсанд зарладаг. Сонирхож байвал холбогдоорой.",
};

const link = "font-semibold underline-offset-2 hover:underline";

// PLACEHOLDER: a draft with no job titles, pay or requirements, because none
// are known. PCHUB must confirm where openings are announced and how to apply,
// or replace this page with the real list.
export default function Page() {
  const facebook = (label: string) => (
    <a href={contact.facebook} target="_blank" rel="noreferrer" className={link}>
      {label}
    </a>
  );

  return (
    <InfoPage title="Ажлын байр" lead="Нээлттэй ажлын байрыг манай Facebook хуудсанд зарладаг.">
      <InfoGrid>
        <InfoSection icon={<BellIcon size={22} />} title="Нээлттэй ажлын байр">
          <InfoText>
            <p>
              Одоо хүн авч буй ажлын байр, тавигдах шаардлагыг {facebook("Facebook хуудсанд")} зарлана.
            </p>
            <p>Сонирхсон зар байвал мессеж бичих эсвэл утсаар холбогдоорой.</p>
          </InfoText>
        </InfoSection>

        <InfoSection icon={<PhoneIcon size={22} />} title="Хэрхэн холбогдох">
          <InfoList>
            <li>{facebook("Facebook хуудсаар")} мессеж бичнэ.</li>
            <li>
              <a href={`tel:${contact.phone}`} className={link}>{contact.phone}</a> дугаарт залгана.{" "}
              {shopPolicy.hours}.
            </li>
            <li>Сонирхож буй ажил, өөрийн туршлагаа товч бичээрэй.</li>
          </InfoList>
        </InfoSection>

        <InfoSection icon={<StoreIcon size={22} />} title="PC дэлгүүрийн ажил" wide>
          <InfoText>
            <p>
              PC-ийн дэлгүүрийн ажил ерөнхийдөө худалдан авагчид тохирох бараа сонгоход туслах,
              компьютер угсарч тохируулах, захиалга бэлтгэж хүргэлтэд гаргах зэргээс бүрдэнэ.
            </p>
            <p>Аль ажилд хүн авч байгааг зар бүрд бичнэ.</p>
          </InfoText>
        </InfoSection>
      </InfoGrid>
    </InfoPage>
  );
}
