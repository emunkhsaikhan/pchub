import { ClockIcon, PhoneIcon, TruckIcon } from "@/components/icons";
import { contact, shopPolicy } from "@/data/site";
import { formatPrice } from "@/lib/format";

/** A slim strip above the header with the things buyers ask first. Scrolls away. */
export function UtilityBar() {
  return (
    <div className="shell flex items-center justify-center gap-6 pt-2.5 text-xs text-mute md:justify-between">
      <p className="flex items-center gap-2">
        <TruckIcon size={15} className="shrink-0 text-teal" />
        <span>
          Улаанбаатарт {formatPrice(shopPolicy.freeDeliveryFrom)}-с дээш захиалга{" "}
          <b className="font-semibold text-ink">үнэгүй хүргэнэ</b>
          <span className="max-md:hidden"> · Storepay-ээр 4 хувааж төлөх боломжтой</span>
        </span>
      </p>
      <p className="flex items-center gap-4 max-md:hidden">
        <span className="flex items-center gap-1.5">
          <ClockIcon size={14} />
          {shopPolicy.hours}
        </span>
        <a
          href={`tel:${contact.phone}`}
          className="flex items-center gap-1.5 font-medium text-ink hover:text-accent"
        >
          <PhoneIcon size={13} />
          {contact.phone.replace(/(\d{4})(\d{4})/, "$1 $2")}
        </a>
      </p>
    </div>
  );
}
