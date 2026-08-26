"use client";

import { useState } from "react";
import { Phone, MapPin, Send, CheckCircle, AlertCircle, Map } from "lucide-react";
import type { StoreSettings } from "@/lib/types";

interface Props {
  settings: StoreSettings;
}

export default function Contact({ settings }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (submitStatus.type) {
      setSubmitStatus({ type: null, message: "" });
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      setSubmitStatus({
        type: "error",
        message: "Please fill in all fields",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setSubmitStatus({
        type: "error",
        message: "Please enter a valid email address",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          senderName: formData.name,
          senderEmail: formData.email,
          senderPhone: formData.phone,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({
          type: "success",
          message: "Message sent successfully! We'll get back to you soon.",
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          message: "",
        });
      } else {
        setSubmitStatus({
          type: "error",
          message: data.message || "Failed to send message. Please try again.",
        });
      }
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const phone = settings.store_phone || settings.store_whatsapp || "+977 9812345678";
  const whatsapp = settings.store_whatsapp || "";

  return (
    <section id="contact" className="py-12 sm:py-16 relative overflow-hidden bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]">
      {/* Background Blobs */}
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--ocean-text)]">
            Get In Touch
          </h2>
          <p className="mt-4 text-lg text-[var(--ocean-text-secondary)]">
            Have questions? We&apos;d love to hear from you
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: INFO & MAP */}
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {/* Contact Card */}
                <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-6 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] text-[var(--ocean-accent)] mb-4 shadow-md shrink-0">
                    <Phone size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-[var(--ocean-on-panel)] text-lg mb-2">Contact Info</h3>
                  <p className="text-[var(--ocean-on-panel-muted)] text-sm sm:text-base">{phone}</p>
                  <p className="text-[var(--ocean-on-panel-muted)] text-sm sm:text-base">
                    {settings.store_email || "info@sauravtrades.com"}
                  </p>
                </div>

                {/* Location Card */}
                <div className="bg-[var(--ocean-panel-2)] rounded-2xl p-6 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] text-[var(--ocean-accent)] mb-4 shadow-md shrink-0">
                    <Map size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-[var(--ocean-on-panel)] text-lg mb-2">Our Location</h3>
                  <p className="text-[var(--ocean-on-panel-muted)] text-sm sm:text-base whitespace-pre-line">
                    {settings.store_address || "Birtamode, Jhapa, Nepal"}
                  </p>
                </div>
              </div>

              {/* Map Card */}
              <div className="glass-light rounded-2xl p-3 hover:shadow-xl transition-all duration-300">
                <div className="w-full h-64 lg:h-72 rounded-xl overflow-hidden border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3565.44961559477!2d87.98188157523912!3d26.666063676794697!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39e5ba596f24301d%3A0xc31c039f99602e97!2sBirtamode!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Birtamode, Jhapa Location"
                  />
                </div>
                {whatsapp ? (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-[var(--ocean-on-panel)] bg-[var(--ocean-success)] hover:bg-[var(--ocean-success)] transition-all"
                  >
                    <MapPin size={18} aria-hidden="true" />
                    Chat on WhatsApp
                  </a>
                ) : (
                  <span className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-[var(--ocean-text-secondary)] bg-[var(--ocean-surface)] cursor-not-allowed">
                    <MapPin size={18} aria-hidden="true" />
                    WhatsApp coming soon
                  </span>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: CONTACT FORM */}
            <div className="lg:col-span-8 order-1 lg:order-2">
              <div className="glass-light rounded-3xl p-6 sm:p-10 shadow-sm border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]">
                <div className="mb-8">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--ocean-text)] mb-2">
                    Send us a message
                  </h3>
                  <p className="text-[var(--ocean-text-secondary)]">
                    We&apos;ll get back to you within 24 hours.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-semibold text-[var(--ocean-text)] ml-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] focus:border-transparent outline-none transition-all placeholder:text-[var(--ocean-text-muted)]"
                        placeholder="John Doe"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-semibold text-[var(--ocean-text)] ml-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] focus:border-transparent outline-none transition-all placeholder:text-[var(--ocean-text-muted)]"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <label htmlFor="phone" className="text-sm font-semibold text-[var(--ocean-text)] ml-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] focus:border-transparent outline-none transition-all placeholder:text-[var(--ocean-text-muted)]"
                      placeholder="+977 98..."
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-semibold text-[var(--ocean-text)] ml-1">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={5}
                      className="w-full px-4 py-3.5 rounded-xl bg-[var(--ocean-surface-light)] border border-[color-mix(in_srgb,var(--ocean-panel)_15%,transparent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--ocean-accent)_60%,transparent)] focus:border-transparent outline-none transition-all resize-none placeholder:text-[var(--ocean-text-muted)]"
                      placeholder="How can we help you?"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full md:w-auto min-w-50 inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-[var(--ocean-text)] font-bold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl hover:-translate-y-0.5 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isSubmitting ? "Sending..." : "Send Message"}
                      {!isSubmitting && <Send size={20} aria-hidden="true" />}
                    </button>
                  </div>

                  {/* Status Message */}
                  {submitStatus.type && (
                    <div
                      role="status"
                      className={`mt-4 flex items-center gap-3 p-4 rounded-xl border ${
                        submitStatus.type === "success"
                          ? "bg-[color-mix(in_srgb,var(--ocean-success)_10%,transparent)] border-[color-mix(in_srgb,var(--ocean-success)_30%,transparent)] text-[var(--ocean-text)]"
                          : "bg-[color-mix(in_srgb,var(--ocean-danger)_10%,transparent)] border-[color-mix(in_srgb,var(--ocean-danger)_30%,transparent)] text-[var(--ocean-danger)]"
                      }`}
                    >
                      {submitStatus.type === "success" ? (
                        <CheckCircle size={20} aria-hidden="true" />
                      ) : (
                        <AlertCircle size={20} aria-hidden="true" />
                      )}
                      <p className="text-sm font-medium">{submitStatus.message}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
