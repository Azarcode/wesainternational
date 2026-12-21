"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowRight, Package, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import type { PaginatedResult } from "@/types/api";
import type { PackageDto } from "@/types/entities";
import { Reveal } from "./motion-reveal";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export function PackagesSection() {
  const [packages, setPackages] = useState<PackageDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadActivePackages = useCallback(async () => {
    const { data } = await apiRequest<PaginatedResult<PackageDto>>(
      "/api/packages/public?limit=12"
    );
    return data.items.filter((item) => item.isActive);
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await loadActivePackages();
      setPackages(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load packages at this moment."
      );
    } finally {
      setLoading(false);
    }
  }, [loadActivePackages]);

  useEffect(() => {
    let active = true;
    loadActivePackages()
      .then((items) => {
        if (active) setPackages(items);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load packages at this moment."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadActivePackages]);

  return (
    <section
      id="packages"
      className="scroll-mt-20 border-t border-[#E2E8F0] bg-white py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0043A7]">
            Curated Offerings
          </p>
          <h2 className="font-heading-condensed mt-2 text-3xl font-bold tracking-tight text-[#172033] sm:text-4xl">
            Featured Travel &amp; Visa Packages
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#64748B]">
            Explore our currently active assistance packages with transparent
            pricing in INR.
          </p>
        </Reveal>

        {/* Loading State */}
        {loading ? (
          <div
            className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading packages"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
              >
                <div className="aspect-[16/10] w-full animate-pulse bg-slate-200/80" />
                <div className="space-y-3 p-6">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200/80" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
                  <div className="pt-3">
                    <div className="h-7 w-1/3 animate-pulse rounded bg-slate-200/80" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-red-200 bg-white p-7 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#172033]">
              Unable to Load Packages
            </h3>
            <p className="mt-2 text-sm text-[#64748B]">{error}</p>
            <button
              type="button"
              onClick={() => void handleRetry()}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#0043A7] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#002B70] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          </div>
        ) : packages.length === 0 ? (
          /* Empty State */
          <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-7 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#0043A7]">
              <Package className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#172033]">
              No Active Packages Available Right Now
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              New visa and travel packages will appear here as soon as they are
              published. Contact our team directly for tailored assistance.
            </p>
            <Link
              href="#contact"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#0043A7] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#002B70]"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          /* Active Packages Grid */
          <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-8 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, idx) => (
              <Reveal key={pkg.id} delay={idx * 0.05} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#0043A7]/35 hover:shadow-md">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={pkg.imageUrl}
                      alt={pkg.name}
                      fill
                      unoptimized
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight text-[#172033]">
                        {pkg.name}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                        {pkg.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#E2E8F0] pt-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Package Price
                        </p>
                        <p className="mt-0.5 text-xl font-bold tracking-tight text-[#0043A7]">
                          {inrFormatter.format(pkg.price)}
                        </p>
                      </div>

                      <Link
                        href="#contact"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#0043A7] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#002B70]"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
