import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { MapPin, Mail, Phone, Printer, Clock, Send, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import ContactApi, { ContactInfoData } from "../../../api/ContactApi";

const ContactUsSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language || "en") as "en" | "si" | "ta";
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [contactInfo, setContactInfo] = useState<ContactInfoData | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  useEffect(() => {
    ContactApi.getContactInfo()
      .then((res: any) => {
        const data = res?.data || res;
        if (data && (data.telephone || data.email || data.location || data.organizationName)) {
          setContactInfo(data);
        }
      })
      .catch((err) => {
        console.error("Error fetching contact info in ContactUsSection:", err);
      });
  }, []);

  const getLocalized = (
    obj?: { en?: string; si?: string; ta?: string } | string,
    fallback = ""
  ) => {
    if (!obj) return fallback;
    if (typeof obj === "string") return obj.trim() || fallback;
    const current = obj[currentLang]?.trim();
    if (current) return current;
    const en = obj.en?.trim();
    if (en) return en;
    const si = obj.si?.trim();
    if (si) return si;
    const ta = obj.ta?.trim();
    if (ta) return ta;
    return fallback;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setSubmitError(
        currentLang === "si"
          ? "කරුණාකර සියලුම අනිවාර්ය ක්ෂේත්‍ර (නම, විද්‍යුත් තැපෑල, පණිවුඩය) සම්පූර්ණ කරන්න."
          : currentLang === "ta"
          ? "தயவுசெய்து தேவையான அனைத்து புலங்களையும் பூர்த்தி செய்யவும்."
          : "Please complete all required fields (Name, Email, Message)."
      );
      return;
    }
    
    setSubmitting(true);
    setSubmitError(null);
    try {
      await ContactApi.submitInquiry({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim() || (currentLang === "si" ? "සාමාන්‍ය විමසීම" : "General Inquiry"),
        message: formData.message.trim(),
        submissionMethod: "APP",
      });
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          (currentLang === "si"
            ? "පණිවුඩය යොමු කිරීම අසාර්ථක විය. කරුණාකර නැවත උත්සාහ කරන්න."
            : "Failed to send message. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact-us-section" className="w-full" aria-label="Contact Us">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Institutional Contact Details */}
        <div className="lg:col-span-5">
          <div className="pub-card border-t-[3px] border-t-[#7B1E4A] p-6 sm:p-8 space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] block mb-1.5">
                {t("footer.connectWithUs", "Connect With Us")}
              </span>
              <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                {getLocalized(
                  contactInfo?.organizationName,
                  getLocalized(
                    contactInfo?.location?.title,
                    t("homeContact.office", "President's Office")
                  )
                )}
              </h3>
            </div>

            <div className="space-y-5 pt-2 border-t border-[#E5E7EB]">
              {/* Address */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                  <MapPin size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                    {getLocalized(
                      contactInfo?.location?.title,
                      t("contactPage.officeTitle", "Office Location")
                    )}
                  </h4>
                  <p className="text-sm text-[#475569] mt-1 leading-relaxed whitespace-pre-line">
                    {getLocalized(
                      contactInfo?.location?.address,
                      t(
                        "homeContact.addressLine",
                        "President's Office, Galle Face, Colombo 01, Sri Lanka."
                      )
                    )}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                  <Mail size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                    {getLocalized(
                      contactInfo?.email?.title,
                      t("contactPage.emailTitle", "Email Inquiries")
                    )}
                  </h4>
                  <a
                    href={`mailto:${contactInfo?.email?.address || "nirdc@presidentsoffice.lk"}`}
                    className="text-sm text-[#7B1E4A] hover:underline mt-1 block font-semibold"
                  >
                    {contactInfo?.email?.address || "nirdc@presidentsoffice.lk"}
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                  <Phone size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                    {getLocalized(
                      contactInfo?.telephone?.title,
                      t("contactPage.phoneTitle", "Telephone")
                    )}
                  </h4>
                  <a
                    href={`tel:${(contactInfo?.telephone?.number || "+94112354354").replace(/\s+/g, "")}`}
                    className="text-sm text-[#0F172A] hover:text-[#7B1E4A] hover:underline mt-1 block font-semibold"
                  >
                    {contactInfo?.telephone?.number || "+94 (0)11 2354 354"}
                  </a>
                </div>
              </div>

              {/* Fax */}
              {contactInfo?.fax?.number && (
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                    <Printer size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                      {getLocalized(contactInfo?.fax?.title, "Fax Number")}
                    </h4>
                    <span className="text-sm text-[#475569] mt-1 block font-medium">
                      {contactInfo.fax.number}
                    </span>
                  </div>
                </div>
              )}

              {/* Working hours */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                  <Clock size={18} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                    {getLocalized(
                      contactInfo?.workingHours?.title,
                      t("contactPage.hoursTitle", "Working Hours")
                    )}
                  </h4>
                  <p className="text-sm text-[#475569] mt-1">
                    {getLocalized(
                      contactInfo?.workingHours?.schedule,
                      t("contactPage.hours", "Monday - Friday: 8:30 AM - 4:30 PM")
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Public Inquiry / Complaint Form */}
        <div className="lg:col-span-7">
          <div className="pub-card p-6 sm:p-9">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight mb-1.5">
              {t("contactPage.formTitle", "Send Us a Message")}
            </h3>
            <p className="text-sm text-[#475569] mb-7">
              {t(
                "contactPage.formDesc",
                "Fill out the form below and our team will get back to you promptly."
              )}
            </p>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-[4px] space-y-4">
                <CheckCircle2 size={40} className="text-emerald-700 mx-auto" aria-hidden="true" />
                <p className="text-emerald-900 font-semibold text-base">
                  {t(
                    "contactPage.success",
                    "Your message has been received. We will get back to you soon!"
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="pub-btn-outline mt-2"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-[4px] bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2"
                  >
                    <AlertCircle size={16} className="text-red-700 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-[0.08em] text-[#334155] mb-2"
                    >
                      {t("contactPage.name", "Your Full Name")} *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="pub-input"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-[0.08em] text-[#334155] mb-2"
                    >
                      {t("contactPage.email", "Email Address")} *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="pub-input"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#334155] mb-2"
                  >
                    {t("contactPage.subject", "Subject")}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="pub-input"
                    placeholder="Commercialization Inquiry"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#334155] mb-2"
                  >
                    {t("contactPage.message", "Message")} *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="pub-input resize-none"
                    placeholder="Write your message here..."
                  />
                </div>

                <button type="submit" disabled={submitting} className="pub-btn-primary w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      <span>{t("contactPage.sending", "Sending...")}</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} aria-hidden="true" />
                      <span>{t("contactPage.send", "Send Message")}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUsSection;
