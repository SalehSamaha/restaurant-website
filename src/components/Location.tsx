import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { MapPin } from "lucide-react";
import { mapEmbedUrl, mapSearchUrl } from "../config/site";
import Reveal from "./Reveal";

export default function Location() {
  const { t } = useApp();

  return (
    <section id="location" className="py-16 bg-kaffix-cream">
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8 text-center text-3xl font-black text-kaffix-ink"
        >
          {t("location")}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl"
        >
          <div className="rounded-3xl overflow-hidden shadow-luxe border-2 border-kaffix-brass/20 bg-kaffix-white p-1.5">
            <div className="rounded-2xl overflow-hidden h-[350px] md:h-[450px]">
              <iframe
                src={mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>
          <div className="mt-6 text-center">
            <a
              href={mapSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full bg-kaffix-ink px-6 py-3 text-kaffix-cream font-black text-base shadow-luxe hover:scale-105 transition-transform"
            >
              <MapPin className="w-5 h-5 text-kaffix-brass" />
              <span>{t("viewMap")}</span>
            </a>
          </div>
        </motion.div>
      </Reveal>
    </section>
  );
}
