import { Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/logo";
import { addressLines, mapsLink, whatsappLink, type GymSettings } from "@/lib/data/public";
import { cn } from "@/lib/cn";

export function ContactLinks({ settings, className, dark }: { settings: GymSettings | null; className?: string; dark?: boolean }) {
  const wa = whatsappLink(settings?.whatsapp_number);
  const maps = mapsLink(settings);
  const address = addressLines(settings);
  const items = [
    { href: settings?.instagram_url ?? "https://www.instagram.com/korefitnessglasgow/", label: `@${settings?.instagram_handle ?? "korefitnessglasgow"}`, sub: "Instagram", icon: <InstagramIcon className="size-[18px]" />, external: true },
    wa && { href: wa, label: "Message on WhatsApp", sub: "WhatsApp", icon: <WhatsAppIcon className="size-[18px]" />, external: true },
    settings?.phone && { href: `tel:${settings.phone.replace(/\s+/g, "")}`, label: settings.phone, sub: "Call", icon: <Phone className="size-[18px]" strokeWidth={1.7} /> },
    settings?.contact_email && { href: `mailto:${settings.contact_email}`, label: settings.contact_email, sub: "Email", icon: <Mail className="size-[18px]" strokeWidth={1.7} /> },
    maps && { href: maps, label: address.length ? address.join(", ") : "Get directions", sub: "Directions", icon: <MapPin className="size-[18px]" strokeWidth={1.7} />, external: true },
  ].filter(Boolean) as Array<{ href: string; label: string; sub: string; icon: React.ReactNode; external?: boolean }>;

  return (
    <ul className={cn("divide-y", dark ? "divide-white/10" : "divide-line", className)}>
      {items.map((i) => (
        <li key={i.sub}>
          <a
            href={i.href}
            {...(i.external ? { target: "_blank", rel: "noreferrer" } : {})}
            className={cn("group flex items-center gap-3.5 py-3 transition", dark ? "text-white" : "text-ink")}
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl transition", dark ? "bg-white/[0.07] group-hover:bg-white/15" : "bg-bone group-hover:bg-ink group-hover:text-white")}>
              {i.icon}
            </span>
            <span className="min-w-0">
              <span className={cn("block text-[11px] uppercase tracking-[0.14em]", dark ? "text-white/45" : "text-mute")}>{i.sub}</span>
              <span className="block truncate text-[14px] font-medium">{i.label}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
