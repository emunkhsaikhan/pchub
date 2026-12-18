import type { Metadata } from "next";
import { CartIcon, CheckIcon, HeartIcon, PhoneIcon, TruckIcon } from "@/components/icons";
import { InfoGrid, InfoList, InfoPage, InfoSection } from "@/components/site/info-page";
import { contact, shopPolicy } from "@/data/site";

export const metadata: Metadata = {
  title: "Нууцлал",
  description: "PCHUB захиалга хийхэд ямар мэдээлэл авч, юунд ашиглаж, хэнтэй хуваалцдаг вэ.",
};

// PLACEHOLDER: a plain-language draft that follows what the checkout asks for
// and what the site keeps in the browser; it is not legal advice. PCHUB must
// confirm every line, fill the "(тодруулах)" line and add its legal name.
export default function Page() {
  return (
    <InfoPage
      title="Нууцлал"
      lead="Захиалга хийхэд бид ямар мэдээлэл авч, юунд ашигладгийг энд тайлбарлав."
    >
      <InfoGrid>
        <Section icon={<CartIcon size={22} />} title="Цуглуулдаг мэдээлэл">
          <li>Нэр, утасны дугаар.</li>
          <li>Хүргэлтийн хаяг: дүүрэг, хаяг.</li>
          <li>И-мэйл хаяг (заавал биш).</li>
          <li>Захиалсан бараа, төлбөрийн хэлбэр.</li>
        </Section>

        <Section icon={<CheckIcon size={22} />} title="Юунд ашигладаг">
          <li>Захиалгыг баталгаажуулж, хүргэхэд.</li>
          <li>Захиалгын талаар тантай холбогдоход.</li>
          <li>Баталгаа, буцаалтын үйлчилгээ үзүүлэхэд.</li>
          <li>«Ирэхэд мэдэгдэх» хүсэлт үлдээсэн бол бараа ирэхэд мессежээр мэдэгдэхэд.</li>
        </Section>

        <Section icon={<TruckIcon size={22} />} title="Хэнтэй хуваалцдаг">
          <li>Хүргэлтийн үйлчилгээ: нэр, утас, хаяг.</li>
          <li>Төлбөрийн үйлчилгээ (QPay, Storepay, банк): төлбөр хийхэд шаардлагатай мэдээлэл.</li>
          <li>Зөвхөн захиалгыг биелүүлэхэд шаардлагатай хэмжээгээр хуваалцана.</li>
        </Section>

        <Section icon={<HeartIcon size={22} />} title="Таны хөтөч дээр хадгалагддаг">
          <li>Сагс, хадгалсан бараа, сүүлд үзсэн барааны жагсаалт таны өөрийн хөтөч дээр хадгалагдана.</li>
          <li>Өөр төхөөрөмж, өөр хөтөч дээр харагдахгүй.</li>
          <li>Хөтчийнхөө өгөгдлийг цэвэрлэвэл эдгээр устна.</li>
        </Section>

        <Section icon={<PhoneIcon size={22} />} title="Мэдээллээ устгуулах" wide>
          <li>
            Мэдээллээ устгуулах бол{" "}
            <a href={`tel:${contact.phone}`} className="font-semibold underline-offset-2 hover:underline">
              {contact.phone}
            </a>{" "}
            дугаарт залгана уу. {shopPolicy.hours}.
          </li>
          <li>Захиалгын мэдээллийг хадгалах хугацаа: (тодруулах).</li>
          <li>Энэ хуудас өөрчлөгдвөл энд шинэчилнэ.</li>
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
