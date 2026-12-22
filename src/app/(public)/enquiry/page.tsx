import type { Metadata } from "next";
import { PublicEnquiryForm } from "@/components/enquiries/public-enquiry-form";

export const metadata: Metadata = {
  title: "Apply for Study or Tourist Visa",
  description:
    "Submit your enquiry to WESA International for Study Abroad counseling, university admissions, or Western Tourist & Visit Visa support.",
};

export default function EnquiryPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-6 space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">
          Service Enquiry Form
        </h1>
        <p className="text-sm text-[#64748B]">
          Fill in your details below and our team will contact you promptly.
        </p>
      </div>
      <PublicEnquiryForm />
    </div>
  );
}
