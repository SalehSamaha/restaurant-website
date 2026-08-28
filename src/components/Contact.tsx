import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { Phone, MessageCircle, Camera, Music2, Star } from "lucide-react";
import { siteConfig } from "../config/site";
import { trackGrowthEvent } from "../lib/analytics";
import Reveal from "./Reveal";

export default function Contact() {
  const { t } = useApp();

  const contacts = [
    {
      href: `tel:${siteConfig.phone}`,
      icon: Phone,
      label: t("callUs"),
      value: siteConfig.phone,
      iconBg: "bg-kaffix-ink",
      iconColor: "text-kaffix-cream",
      valueColor: "text-kaffix-brown",
    },
    {
      href: `https://wa.me/${siteConfig.whatsappNumber}`,
      icon: MessageCircle,
      label: t("whatsapp"),
      value: siteConfig.phone,
      iconBg: "bg-green-500",
      iconColor: "text-white",
      valueColor: "text-green-600",
    },
    {
      href: siteConfig.instagramUrl,
      icon: Camera,
      label: "Instagram",
      value: siteConfig.instagramHandle,
      iconBg: "bg-gradient-to-br from-[#833AB4] via-[#C13584] to-[#E1306C]",
      iconColor: "text-white",
      valueColor: "text-[#C13584]",
    },
    ...(siteConfig.tiktokUrl
      ? [
          {
            href: siteConfig.tiktokUrl,
            icon: Music2,
            label: "TikTok",
            value: siteConfig.tiktokHandle,
            iconBg: "bg-black",
            iconColor: "text-white",
            valueColor: "text-kaffix-ink/60",
          },
        ]
      : []),
    ...(siteConfig.googleReviewUrl
      ? [
          {
            href: siteConfig.googleReviewUrl,
            icon: Star,
            label: "Google Reviews",
            value: "Rate us",
            iconBg: "bg-gradient-to-tr from-[#4285F4] via-[#34A853] to-[#FBBC05]",
            iconColor: "text-white",
            valueColor: "text-[#4285F4]",
          },
        ]
      : []),
  ];

  return (
    <section id="contact" className="py-16 bg-kaffix-beige relative overflow-hidden pattern-bg">
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 text-center text-3xl font-black text-kaffix-ink"
        >
          {t("contact")}
        </motion.h2>
        <div className="mx-auto max-w-5xl grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4 text-kaffix-ink">
          {contacts.map((c, i) => (
            <motion.a
              key={i}
              href={c.href}
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={() => {
                if (c.href.includes("wa.me")) trackGrowthEvent("whatsapp_click", { source: "contact" });
                if (c.label === "Google Reviews") trackGrowthEvent("review_click", { source: "contact" });
              }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              className="group flex flex-col items-center rounded-2xl bg-kaffix-cream p-5 sm:p-6 shadow-luxe shadow-luxe-hover border border-kaffix-line text-center transition-all"
            >
              <div
                className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${c.iconBg} ${c.iconColor} group-hover:scale-110 transition-transform`}
              >
                <c.icon className="w-6 h-6" />
              </div>
              <h3 className="mb-1 text-base font-black">{c.label}</h3>
              <p className={`${c.valueColor} font-bold text-xs sm:text-sm break-all`} dir="ltr">
                {c.value}
              </p>
            </motion.a>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
