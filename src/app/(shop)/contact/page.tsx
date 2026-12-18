import type { Metadata } from "next";
import Link from "next/link";
import { ClockIcon, FacebookIcon, PhoneIcon, StoreIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection, InfoText } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";

export const metadata: Metadata = {
  title: "Холбоо барих",
  description: `PCHUB-тэй ${contact.phone} дугаараар эсвэл Facebook хуудсаар холбогдоно. ${shopPolicy.hours}.`,
};

const link = "font-semibold underline-offset-2 hover:underline";
const callout =
  "self-start font-display text-2xl font-bold tracking-[-0.02em] transition-colors duration-150 ease-out hover:text-accent";

/** "https://www.facebook.com/pchub.mn/" → "pchub.mn" */
const facebookName = contact.facebook.replace(/\/+$/, "").split("/").pop();

// PLACEHOLDER: the phone and Facebook page are from the shop's public pages;
// the hours and the address are placeholders. Confirm all four with PCHUB.
export default function Page() {
  return (
    <InfoPage title="Холбоо барих" lead="Захиалгын талаарх асуултад утсаар хамгийн хурдан хариулна.">
      <InfoGrid>
        <InfoSection icon={<PhoneIcon size={22} />} title="Утас">
          <InfoText>
            <a href={`tel:${contact.phone}`} className={`${callout} tabular-nums`}>
              {contact.phone}
            </a>
            <p className="text-mute">
              Захиалга, хүргэлт, баталгааны талаар залгаж асууна уу. Захиалгын дугаараа хэлбэл хурдан
              шийднэ.
            </p>
          </InfoText>
        </InfoSection>

        <InfoSection icon={<FacebookIcon size={22} />} title="Facebook">
          <InfoText>
            <a href={contact.facebook} target="_blank" rel="noreferrer" className={`${callout} break-all`}>
              {facebookName}
            </a>
            <p className="text-mute">Манай Facebook хуудсаар мессеж бичиж болно. Шинэ цонхонд нээгдэнэ.</p>
          </InfoText>
        </InfoSection>

        <InfoSection icon={<ClockIcon size={22} />} title="Ажлын цаг">
          <InfoList>
            <li>{shopPolicy.hours}</li>
            <li>Дэлгүүрээс очиж авах захиалгыг энэ цагаар олгоно.</li>
          </InfoList>
        </InfoSection>

        <InfoSection icon={<StoreIcon size={22} />} title="Хаяг">
          <InfoList>
            <li>{shopPolicy.pickupAddress}</li>
            <li>
              Захиалгаа эндээс очиж авч болно. Дэлгэрэнгүйг{" "}
              <Link href="/branches" className={link}>Салбар</Link> хуудаснаас үзнэ үү.
            </li>
          </InfoList>
        </InfoSection>
      </InfoGrid>
    </InfoPage>
  );
}
