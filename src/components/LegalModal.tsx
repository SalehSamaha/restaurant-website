import { motion } from "framer-motion";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { X } from "lucide-react";
import { siteConfig } from "../config/site";

interface Props {
  type: "privacy" | "terms";
  onClose: () => void;
}

// NOTE for whoever is customizing this per client: every [bracketed] value
// below needs a real answer before this goes live for a paying client —
// contact email/phone, and the cafe's actual name. This is English-only for
// now; add an Arabic version in each string if the client needs full
// bilingual legal text.
export default function LegalModal({ type, onClose }: Props) {
  useEscapeKey(onClose);

  const title = type === "privacy" ? "Privacy Policy" : "Terms of Use";

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        className="bg-kaffix-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full text-kaffix-ink shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6 sticky top-0 bg-kaffix-white pb-2">
          <h3 id="legal-modal-title" className="text-2xl font-black">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="text-3xl hover:text-kaffix-brass-dark">
            <X />
          </button>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-kaffix-ink/85">
          {type === "privacy" ? <PrivacyContent /> : <TermsContent />}
        </div>
      </motion.div>
    </div>
  );
}

function PrivacyContent() {
  return (
    <>
      <p className="text-xs text-kaffix-ink/50">Last updated: [date]</p>
      <p>
        {siteConfig.name} ("we," "us") operates this website. This page
        explains what information we collect, why, and how it's handled.
      </p>
      <h4 className="font-black text-base pt-2">What we collect</h4>
      <p>
        <strong>If you place an order:</strong> your name (if you choose to
        give it), preferred pickup/delivery time, any notes you add, and the
        items and total of your order. This is sent as a WhatsApp message to
        place your order, and is also saved in our database along with a
        short order code, so our staff can see and prepare your order without
        needing to reopen WhatsApp. We only keep what's needed to fulfil the
        order and do not share it with third parties.
      </p>
      <p>
        <strong>If you create an account:</strong> your email address and
        password, handled securely by our authentication provider.
      </p>
      <p>
        <strong>If you leave a review:</strong> your email address, star
        rating, and comment, associated with the menu item you reviewed.
      </p>
      <p>
        <strong>Anonymous usage analytics:</strong> basic, anonymous
        interactions tied to a random session ID that resets each visit —
        never your name, email, IP address, or what you ordered.
      </p>
      <h4 className="font-black text-base pt-2">How long we keep it</h4>
      <p>
        Order records (items, total, order code, and any name or notes you
        provided) are kept for <strong>30 days</strong> after the order is
        placed, then automatically deleted. Reviews and account data are kept
        until you ask us to remove them.
      </p>
      <h4 className="font-black text-base pt-2">What we don't do</h4>
      <p>
        We do not sell your information, use third-party advertising
        trackers, or store payment card details on this site.
      </p>
      <h4 className="font-black text-base pt-2">Your rights</h4>
      <p>
        You can ask us to tell you what data we hold about you, correct it,
        or delete it, by contacting us at [contact email].
      </p>
      <h4 className="font-black text-base pt-2">Contact</h4>
      <p>Questions about this policy: [contact email / phone].</p>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <p className="text-xs text-kaffix-ink/50">Last updated: [date]</p>
      <p>By using this website, you agree to the following terms.</p>
      <h4 className="font-black text-base pt-2">Ordering</h4>
      <p>
        This website displays our menu and lets you build an order to send
        us via WhatsApp. Placing an order here does not charge you or
        process any payment — it sends your order details to us so we can
        confirm pricing, availability, and payment directly with you.
      </p>
      <h4 className="font-black text-base pt-2">Menu accuracy</h4>
      <p>
        We do our best to keep menu items, prices, and photos accurate.
        Please tell our staff about any allergies or dietary restrictions
        when you order.
      </p>
      <h4 className="font-black text-base pt-2">Accounts</h4>
      <p>
        If you create an account, you're responsible for keeping your login
        details secure.
      </p>
      <h4 className="font-black text-base pt-2">Reviews</h4>
      <p>
        Reviews you submit are visible to other visitors. We reserve the
        right to remove reviews that are abusive, spam, or unrelated to the
        menu item.
      </p>
      <h4 className="font-black text-base pt-2">Content ownership</h4>
      <p>
        All menu content, photos, and branding on this site belong to{" "}
        {siteConfig.name} unless otherwise noted.
      </p>
      <h4 className="font-black text-base pt-2">Contact</h4>
      <p>Questions about these terms: [contact email / phone].</p>
    </>
  );
}
