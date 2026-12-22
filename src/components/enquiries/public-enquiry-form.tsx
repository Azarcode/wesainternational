"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, ApiClientError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { publicEnquirySchema } from "@/lib/validations/enquiry";

type PublicEnquiryFormValues = z.input<typeof publicEnquirySchema>;

const QUICK_TOPICS = [
  "UG / PG Admissions",
  "UK & Global Visas",
  "Tourist / Visitor Visas",
  "Interview Prep",
  "Career Counseling",
] as const;

export function PublicEnquiryForm() {
  const [formLoadedAt, setFormLoadedAt] = useState<number | undefined>(
    undefined
  );
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFormLoadedAt(Date.now());
    }, 0);
    return () => clearTimeout(timer);
  }, [submittedId]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PublicEnquiryFormValues>({
    resolver: zodResolver(publicEnquirySchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      message: "",
      website: "",
    },
  });

  function toggleTopic(topic: string) {
    const nextTopics = selectedTopics.includes(topic)
      ? selectedTopics.filter((item) => item !== topic)
      : [...selectedTopics, topic];

    setSelectedTopics(nextTopics);

    const currentMessage = getValues("message") ?? "";
    const stripped = currentMessage
      .replace(/^Interested in:[^\n]*\n?/i, "")
      .trimStart();

    const prefix =
      nextTopics.length > 0 ? `Interested in: ${nextTopics.join(", ")}\n` : "";

    setValue("message", `${prefix}${stripped}`, {
      shouldDirty: true,
      shouldValidate: Boolean(currentMessage),
    });
  }

  async function onSubmit(values: PublicEnquiryFormValues) {
    try {
      const { data, message } = await apiRequest<{ id: string }>(
        "/api/enquiries/public",
        {
          method: "POST",
          body: JSON.stringify({
            ...values,
            submittedAtToken: formLoadedAt,
          }),
        }
      );
      setSubmittedId(data.id);
      setSelectedTopics([]);
      toast.success(message || "Enquiry submitted successfully");
      reset();
    } catch (error) {
      if (error instanceof ApiClientError && error.details) {
        for (const [field, messages] of Object.entries(error.details)) {
          if (
            field === "fullName" ||
            field === "phone" ||
            field === "email" ||
            field === "address" ||
            field === "message"
          ) {
            setError(field, { message: messages[0] });
          }
        }
      }
      toast.error(
        error instanceof Error ? error.message : "Failed to submit enquiry"
      );
    }
  }

  if (submittedId) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-5 text-2xl font-bold text-[#0B1E4A]">
          Enquiry Received
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
          Thank you for reaching out. Your enquiry reference is{" "}
          <span className="rounded-md bg-[#EEF4FF] px-2 py-0.5 font-mono font-bold text-[#0043A7]">
            {submittedId.slice(-8).toUpperCase()}
          </span>
          . Our counselors will review your requirements and contact you
          shortly.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6 rounded-full px-6 font-semibold"
          onClick={() => setSubmittedId(null)}
        >
          Submit Another Enquiry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-[0_14px_40px_-14px_rgba(11,30,74,0.12)]">
      <div className="border-b border-[#E2E8F0] bg-gradient-to-r from-[#F8FAFC] to-[#EEF4FF]/60 px-6 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0043A7]">
              Free Counseling Form
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#0B1E4A]">
              Book Your Free Consultation
            </h3>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0043A7] shadow-2xs ring-1 ring-[#0043A7]/15 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick Response</span>
          </span>
        </div>
        <p className="mt-1 text-xs text-[#475569] sm:text-sm">
          Share your academic or immigration goals and our India/UK counselors
          will guide you step by step.
        </p>
      </div>

      <div className="flex-1 p-6 sm:p-7">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Honeypot field for automated spam bots */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label
                htmlFor="fullName"
                className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]"
              >
                Full Name <span className="text-red-500">*</span>
              </Label>
              <div className="group relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-[#0043A7]"
                  aria-hidden="true"
                />
                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={cn(
                    "h-11 rounded-xl border-[#DCE5F2] bg-[#F8FAFC]/80 pl-10 text-sm font-medium text-[#0B1E4A] transition-all focus:border-[#0043A7] focus:bg-white focus:ring-4 focus:ring-[#0043A7]/10",
                    errors.fullName &&
                      "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
                  )}
                  {...register("fullName")}
                />
              </div>
              {errors.fullName ? (
                <p className="text-xs font-medium text-red-600">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <Label
                htmlFor="phone"
                className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]"
              >
                Phone / WhatsApp <span className="text-red-500">*</span>
              </Label>
              <div className="group relative">
                <Phone
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-[#0043A7]"
                  aria-hidden="true"
                />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 99461 35007"
                  aria-invalid={Boolean(errors.phone)}
                  className={cn(
                    "h-11 rounded-xl border-[#DCE5F2] bg-[#F8FAFC]/80 pl-10 text-sm font-medium text-[#0B1E4A] transition-all focus:border-[#0043A7] focus:bg-white focus:ring-4 focus:ring-[#0043A7]/10",
                    errors.phone &&
                      "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
                  )}
                  {...register("phone")}
                />
              </div>
              {errors.phone ? (
                <p className="text-xs font-medium text-red-600">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]"
              >
                Email Address <span className="text-red-500">*</span>
              </Label>
              <div className="group relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-[#0043A7]"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={cn(
                    "h-11 rounded-xl border-[#DCE5F2] bg-[#F8FAFC]/80 pl-10 text-sm font-medium text-[#0B1E4A] transition-all focus:border-[#0043A7] focus:bg-white focus:ring-4 focus:ring-[#0043A7]/10",
                    errors.email &&
                      "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
                  )}
                  {...register("email")}
                />
              </div>
              {errors.email ? (
                <p className="text-xs font-medium text-red-600">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            {/* Location / Address */}
            <div className="space-y-1.5">
              <Label
                htmlFor="address"
                className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]"
              >
                City / Address <span className="text-red-500">*</span>
              </Label>
              <div className="group relative">
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-[#0043A7]"
                  aria-hidden="true"
                />
                <Input
                  id="address"
                  placeholder="City, State, Country"
                  aria-invalid={Boolean(errors.address)}
                  className={cn(
                    "h-11 rounded-xl border-[#DCE5F2] bg-[#F8FAFC]/80 pl-10 text-sm font-medium text-[#0B1E4A] transition-all focus:border-[#0043A7] focus:bg-white focus:ring-4 focus:ring-[#0043A7]/10",
                    errors.address &&
                      "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
                  )}
                  {...register("address")}
                />
              </div>
              {errors.address ? (
                <p className="text-xs font-medium text-red-600">
                  {errors.address.message}
                </p>
              ) : null}
            </div>
          </div>

          {/* Quick Interest Chips */}
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]">
              Quick Topics{" "}
              <span className="font-medium normal-case text-[#64748B]">
                (tap to add to your message)
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TOPICS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-150 cursor-pointer",
                      active
                        ? "border-[#0043A7] bg-[#0043A7] text-white shadow-2xs"
                        : "border-[#DCE5F2] bg-[#F8FAFC] text-[#334155] hover:border-[#0043A7]/40 hover:bg-[#EEF4FF] hover:text-[#0043A7]"
                    )}
                  >
                    {active ? `✓ ${topic}` : `+ ${topic}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message Box */}
          <div className="space-y-1.5">
            <Label
              htmlFor="message"
              className="text-xs font-bold uppercase tracking-wide text-[#0B1E4A]"
            >
              Message / Counseling Goals{" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="group relative">
              <MessageSquare
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#64748B] transition-colors group-focus-within:text-[#0043A7]"
                aria-hidden="true"
              />
              <Textarea
                id="message"
                rows={4}
                placeholder="Tell us your preferred country, UG/PG course interest, or tourist and student visa needs..."
                aria-invalid={Boolean(errors.message)}
                className={cn(
                  "min-h-[112px] rounded-xl border-[#DCE5F2] bg-[#F8FAFC]/80 pt-3 pl-10 text-sm font-medium text-[#0B1E4A] transition-all focus:border-[#0043A7] focus:bg-white focus:ring-4 focus:ring-[#0043A7]/10",
                  errors.message &&
                    "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
                )}
                {...register("message")}
              />
            </div>
            {errors.message ? (
              <p className="text-xs font-medium text-red-600">
                {errors.message.message}
              </p>
            ) : null}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-8 text-sm font-bold text-white shadow-[0_10px_24px_-6px_rgba(0,67,167,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#002B70] hover:to-[#0043A7] hover:shadow-lg sm:w-auto"
              disabled={isSubmitting}
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Sending Enquiry..." : "Submit Enquiry"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
