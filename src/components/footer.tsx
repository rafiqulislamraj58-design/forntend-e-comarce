
import Link from "next/link";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  MessageCircle,
} from "lucide-react";

const EMAIL = "mamunshordar121201@gmail.com";
const WHATSAPP_NUMBER = "8801957046505";

const whatsappMessage = encodeURIComponent(
  "Assalamu Alaikum! I am interested in your products. Please share more details."
);

const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

const shopLinks = [
  { label: "Shop All", href: "/products" },
  { label: "Abaya", href: "/products?category=abaya" },
  { label: "Borka", href: "/products?category=borka" },
  { label: "Hijab", href: "/products?category=hijab" },
  { label: "Collections", href: "/categories" },
];

const supportLinks = [
  { label: "My Account", href: "/login" },
  { label: "My Orders", href: "/account/orders" },
  { label: "Wholesale Inquiry", href: "/#wholesale" },
  { label: "Contact Us", href: `mailto:${EMAIL}` },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <>
      <footer className="relative overflow-hidden bg-[#211d1a] text-white">

        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#c5a477]/10 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[#c5a477]/10 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

          {/* Main footer */}
          <div className="grid gap-12 border-b border-white/10 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">

            {/* Brand section */}
            <div className="lg:col-span-5">

              <Link href="/" className="group inline-flex flex-col">
                <span className="serif text-3xl tracking-[0.18em] transition-colors duration-300 group-hover:text-[#c5a477] sm:text-4xl">
                  MOMENT BORKA
                </span>

                <span className="mt-2 text-[9px] tracking-[0.45em] text-[#c5a477]">
                  ELEGANCE IN EVERY MOMENT
                </span>
              </Link>

              <p className="mt-7 max-w-md text-sm leading-8 text-white/55">
                Discover the beauty of modest fashion. Thoughtfully selected
                Abayas, Borkas and Hijabs designed to bring elegance, comfort
                and confidence to every moment of your life.
              </p>

              {/* Social links */}
              <div className="mt-8 flex items-center gap-3">

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-300 hover:border-[#c5a477] hover:bg-[#c5a477] hover:text-[#211d1a]"
                >
                  <Facebook size={17} />
                </a>

                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-300 hover:border-[#c5a477] hover:bg-[#c5a477] hover:text-[#211d1a]"
                >
                  <Instagram size={17} />
                </a>

                <a
                  href={`mailto:${EMAIL}`}
                  aria-label="Email"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-300 hover:border-[#c5a477] hover:bg-[#c5a477] hover:text-[#211d1a]"
                >
                  <Mail size={17} />
                </a>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-300 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
                >
                  <MessageCircle size={17} />
                </a>

              </div>
            </div>

            {/* Shop links */}
            <div className="lg:col-span-2">

              <h3 className="mb-7 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#c5a477]">
                Explore
              </h3>

              <ul className="space-y-4">
                {shopLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-white/60 transition-colors duration-300 hover:text-[#c5a477]"
                    >
                      <span>{item.label}</span>

                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>

            </div>

            {/* Support links */}
            <div className="lg:col-span-2">

              <h3 className="mb-7 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#c5a477]">
                Customer Care
              </h3>

              <ul className="space-y-4">
                {supportLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-white/60 transition-colors duration-300 hover:text-[#c5a477]"
                    >
                      <span>{item.label}</span>

                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>

            </div>

            {/* Contact section */}
            <div className="lg:col-span-3">

              <h3 className="mb-7 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#c5a477]">
                Get in Touch
              </h3>

              <div className="space-y-5">

                <a
                  href={`mailto:${EMAIL}`}
                  className="group flex items-start gap-3 text-sm text-white/60 transition-colors hover:text-[#c5a477]"
                >
                  <Mail
                    size={17}
                    className="mt-0.5 shrink-0 text-[#c5a477]"
                  />

                  <span className="break-all">{EMAIL}</span>
                </a>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 text-sm text-white/60 transition-colors hover:text-[#25D366]"
                >
                  <Phone
                    size={17}
                    className="mt-0.5 shrink-0 text-[#c5a477]"
                  />

                  <span>+880 1957-046505</span>
                </a>

                <div className="flex items-start gap-3 text-sm text-white/60">
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-[#c5a477]"
                  />

                  <span>Bangladesh</span>
                </div>

              </div>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#20b957] hover:shadow-lg hover:shadow-[#25D366]/20"
              >
                <MessageCircle size={16} />

                Chat on WhatsApp

                <ArrowUpRight size={15} />
              </a>

            </div>
          </div>

          {/* Brand message */}
          <div className="flex flex-col items-center justify-between gap-5 py-7 text-center sm:flex-row sm:text-left">

            <div className="flex items-center gap-2 text-xs text-white/45">
              <Sparkles size={14} className="text-[#c5a477]" />

              <span>Elegance, comfort & confidence — always.</span>
            </div>

            <p className="text-[10px] tracking-wide text-white/35">
              MADE WITH CARE IN BANGLADESH
            </p>

          </div>

          {/* Bottom copyright */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-center sm:flex-row">

            <p className="text-[11px] text-white/40">
              © {year}{" "}
              <span className="font-semibold text-white/65">
                MOMENT BORKA
              </span>
              . All rights reserved.
            </p>

            <Link
              href="/"
              className="text-[10px] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-[#c5a477]"
            >
              Back to Home ↑
            </Link>

          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group fixed bottom-6 right-6 z-[9999] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-green-900/20 transition-all duration-300 hover:scale-110 hover:bg-[#20ba5a] sm:bottom-8 sm:right-8"
      >
        <MessageCircle size={29} strokeWidth={2.2} />

        <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#211d1a] px-4 py-2.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          Chat with us
        </span>

        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/30" />
      </a>
    </>
  );
}
