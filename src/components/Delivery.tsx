import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { siteConfig } from "../config/site";
import Reveal from "./Reveal";

export default function Delivery() {
  const { t } = useApp();

  const allApps = [
    {
      name: "Jahez",
      bg: "bg-[#FF0000]",
      text: "text-white",
      label: "Jahez",
    },
    {
      name: "HungerStation",
      bg: "bg-[#FFDD00] border-2 border-[#4A2200]",
      text: "text-[#3D1F00]",
      label: (
        <>
          <div className="text-lg font-black tracking-tighter leading-none">HUNGER</div>
          <div className="text-lg font-black tracking-tighter leading-none">STATION</div>
        </>
      ),
    },
    {
      name: "The Chefz",
      bg: "bg-white",
      text: "",
      label: (
        <div className="flex flex-col w-24 h-24 rounded-2xl overflow-hidden text-white font-black italic font-serif text-base shadow-md">
          <div className="bg-[#F26522] flex-1 flex items-center justify-center">THE</div>
          <div className="bg-[#4B1F6F] flex-1 flex items-center justify-center">CHEFZ</div>
        </div>
      ),
    },
    {
      name: "ToYou",
      bg: "bg-white",
      text: "text-[#0A1F5C]",
      label: (
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8" viewBox="0 0 40 40" fill="none">
            <polygon points="0,0 40,20 0,40 12,20" fill="#00E5FF" stroke="#0A1F5C" strokeWidth="2" />
          </svg>
          <div className="flex flex-col text-start font-black text-lg leading-none">
            <span>TO</span>
            <span>YOU</span>
          </div>
        </div>
      ),
    },
  ];

  const apps = allApps.filter((app) => (siteConfig.deliveryApps as readonly string[]).includes(app.name));
  if (apps.length === 0) return null;

  return (
    <section id="delivery" className="py-12 bg-kaffix-beige text-center">
      <Reveal className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-xl sm:text-2xl font-black text-kaffix-ink mb-6"
        >
          {t("deliveryTitle")}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center items-center gap-4 md:gap-8 bg-kaffix-white p-6 sm:p-8 rounded-3xl shadow-xl"
        >
          {apps.map((app, i) => (
            <motion.div
              key={app.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.08 }}
              className={`${app.bg} ${app.text} rounded-2xl flex items-center justify-center font-black p-3 min-w-[100px] h-24 shadow-md`}
            >
              {app.label}
            </motion.div>
          ))}
        </motion.div>
      </Reveal>
    </section>
  );
}
