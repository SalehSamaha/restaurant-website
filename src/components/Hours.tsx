import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { Clock, CheckCircle, XCircle } from "lucide-react";
import Reveal from "./Reveal";

export default function Hours() {
  const { t } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const riyadhTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Riyadh" }));
      const hours = riyadhTime.getHours();
      const days = riyadhTime.getDay();
      let open = false;
      if (hours >= 0 && hours < 2) open = true;
      else if (days >= 0 && days <= 4 && hours >= 7) open = true;
      else if ((days === 5 || days === 6) && hours >= 12) open = true;
      setIsOpen(open);
    };
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="hours" className="py-12 bg-kaffix-beige">
      <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl font-black text-kaffix-ink mb-3">{t("hours")}</h2>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            className={`inline-flex items-center gap-2 px-5 py-1.5 rounded-full font-bold text-base shadow-md ${
              isOpen
                ? "bg-green-100 text-green-800 border border-green-400"
                : "bg-red-100 text-red-800 border border-red-400"
            }`}
          >
            {isOpen ? (
              <>
                <CheckCircle className="w-4 h-4" /> {t("openNow")}
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" /> {t("closed")}
              </>
            )}
            <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-md"
        >
          <div className="rounded-3xl bg-kaffix-white p-6 sm:p-8 shadow-luxe text-kaffix-ink border border-kaffix-line">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-kaffix-line pb-3">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-kaffix-brass" />
                  <p className="text-base sm:text-lg font-bold">{t("sunThu")}</p>
                </div>
                <p className="text-sm sm:text-base font-black text-kaffix-brown" dir="ltr">
                  7:00 AM - 2:00 AM
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-kaffix-brass" />
                  <p className="text-base sm:text-lg font-bold">{t("friSat")}</p>
                </div>
                <p className="text-sm sm:text-base font-black text-kaffix-brown" dir="ltr">
                  12:00 PM - 2:00 AM
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </Reveal>
    </section>
  );
}
