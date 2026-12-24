"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Check, Mail, MapPin, Phone, Send } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MagneticButton } from "@/components/effects/magnetic-button";
import { SectionHeading } from "@/components/section-heading";
import { profile, socials } from "@/data/site-data";

type ContactItem = {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string | null;
};

const contactItems: ContactItem[] = [
  {
    icon: Mail,
    label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
  },
  {
    icon: Phone,
    label: "Telepon / WhatsApp",
    value: profile.phone,
    href: `https://wa.me/${profile.phoneRaw}`,
  },
  {
    icon: MapPin,
    label: "Lokasi",
    value: profile.location,
    href: null,
  },
];

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });
  const contentY = useTransform(smooth, [0, 1], [24, -24]);
  const glowY = useTransform(smooth, [0, 1], ["12%", "-12%"]);
  const glowOpacity = useTransform(smooth, [0, 0.4, 0.7, 1], [0, 0.8, 0.8, 0]);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = `${form.message}\n\n- ${form.name} (${form.email})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
      form.subject || `Message from ${form.name}`
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <motion.section
      ref={ref}
      id="contact"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-24"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.09),rgba(233,196,70,0.05),transparent_70%)] blur-3xl"
      />
      <div className="container relative z-10">
        <SectionHeading
          title="Kontak"
        />

        <motion.div style={{ y: contentY }} className="mt-14 grid items-stretch gap-8 lg:grid-cols-2">
          {/* Left: contact info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex h-full flex-col gap-4"
          >
            <Card className="flex flex-1 flex-col border-arcade-line bg-arcade-card">
              <CardContent className="flex flex-1 flex-col divide-y divide-arcade-line/70 p-0">
                {contactItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-4 p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-600">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-[#5F625C]">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          data-cursor={
                            item.href.startsWith("mailto:") ? "MAIL" : "CHAT"
                          }
                          className="neon-link truncate text-sm font-medium text-[#333632] hover:text-arcade-cyan"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-[#333632]">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-arcade-line bg-arcade-card">
              <CardContent className="p-5">
                <p className="text-sm text-[#5F625C]">Temui saya di:</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {socials.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      title={social.name}
                      data-cursor="OPEN"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-arcade-line bg-arcade-card text-[#5F625C] transition hover:-translate-y-0.5 hover:border-arcade-cyan/50 hover:text-arcade-cyan hover:shadow-neon-cyan"
                    >
                      <social.icon className="h-5 w-5" />
                      <span className="sr-only">{social.name}</span>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="h-full"
          >
            <Card className="h-full border-arcade-line bg-arcade-card">
              <CardContent className="flex h-full flex-col p-6">
                {sent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center py-10 text-center"
                  >
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 12 }}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-600 ring-1 ring-cyan-400/30"
                    >
                      <Check className="h-8 w-8" />
                    </motion.span>
                    <h3 className="mt-5 font-display text-xl font-semibold text-[#1A1B19]">
                      Pesan siap dikirim!
                    </h3>
                    <p className="mt-2 max-w-xs text-sm text-[#5F625C]">
                      Aplikasi email kamu akan terbuka. Jika tidak, kirim
                      langsung ke {profile.email}.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-6"
                      onClick={() => setSent(false)}
                    >
                      Kirim pesan lain
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="name"
                          className="text-xs font-medium uppercase tracking-wider text-[#5F625C]"
                        >
                          Nama
                        </label>
                        <Input
                          id="name"
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                          }
                          placeholder="Nama kamu"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="email"
                          className="text-xs font-medium uppercase tracking-wider text-[#5F625C]"
                        >
                          Email
                        </label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) =>
                            setForm({ ...form, email: e.target.value })
                          }
                          placeholder="email@example.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="subject"
                        className="text-xs font-medium uppercase tracking-wider text-[#5F625C]"
                      >
                        Subjek
                      </label>
                      <Input
                        id="subject"
                        required
                        value={form.subject}
                        onChange={(e) =>
                          setForm({ ...form, subject: e.target.value })
                        }
                        placeholder="Kolaborasi / Projek / Halo"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="message"
                        className="text-xs font-medium uppercase tracking-wider text-[#5F625C]"
                      >
                        Pesan
                      </label>
                      <Textarea
                        id="message"
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) =>
                          setForm({ ...form, message: e.target.value })
                        }
                        placeholder="Tulis pesan kamu..."
                      />
                    </div>

                    <MagneticButton>
                      <Button type="submit" className="mt-auto w-full" data-cursor="SEND">
                        <Send className="h-4 w-4" />
                        Kirim Pesan
                      </Button>
                    </MagneticButton>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
