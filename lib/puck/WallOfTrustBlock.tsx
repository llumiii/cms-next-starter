"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { isSafeImageSrc, isSafePageHref } from "./validation";

export type WallOfTrustCategory = "brand" | "partner" | "customer";
export type WallOfTrustLogoPadding = "none" | "xs" | "sm" | "md" | "lg";
export type WallOfTrustLogoColorMode = "hover" | "always";

export type WallOfTrustLogo = {
  name: string;
  imageUrl: string;
  category: WallOfTrustCategory;
  padding?: WallOfTrustLogoPadding;
  url?: string;
};

const LOGO_PADDING_CLASS: Record<WallOfTrustLogoPadding, string> = {
  none: "p-0",
  xs: "px-2 py-1.5",
  sm: "px-4 py-3",
  md: "px-6 py-5",
  lg: "px-8 py-6",
};

type FilterTab = "all" | WallOfTrustCategory;

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "brand", label: "Our Brands" },
  { value: "partner", label: "Our Partners" },
  { value: "customer", label: "Our Customers" },
];

function splitIntoRows<T>(items: T[]): T[][] {
  if (items.length === 0) return [];
  const rowCount = items.length <= 5 ? 1 : items.length <= 8 ? 2 : 3;
  const rows: T[][] = Array.from({ length: rowCount }, () => []);
  const baseSize = Math.floor(items.length / rowCount);
  const remainder = items.length % rowCount;

  let cursor = 0;
  for (let r = 0; r < rowCount; r++) {
    const size = baseSize + (r < remainder ? 1 : 0);
    rows[r] = items.slice(cursor, cursor + size);
    cursor += size;
  }

  return rows.filter((row) => row.length > 0);
}

function LogoCard({
  logo,
  index,
  visible,
  colorMode = "hover",
}: {
  logo: WallOfTrustLogo;
  index: number;
  visible: boolean;
  colorMode?: WallOfTrustLogoColorMode;
}) {
  const safeImg = logo.imageUrl && isSafeImageSrc(logo.imageUrl) ? logo.imageUrl : null;
  const safeUrl = logo.url && isSafePageHref(logo.url) ? logo.url.trim() : null;
  const delayMs = Math.min(index * 55, 550);
  const padCls = LOGO_PADDING_CLASS[logo.padding ?? "md"] ?? LOGO_PADDING_CLASS.md;
  const imgColorCls =
    colorMode === "always"
      ? "opacity-100 grayscale-0"
      : "opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0";

  const inner = (
    <div
      style={{
        transitionDelay: visible ? `${delayMs}ms` : "0ms",
      }}
      className={`transform-gpu transition-[opacity,transform] duration-600 ease-out will-change-[opacity,transform] ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-8 scale-95 opacity-0"
      }`}
    >
      <div
        className={`group flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#145daa]/30 hover:shadow-md ${padCls}`}
      >
        {safeImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={safeImg}
            alt={logo.name || "Logo"}
            className={`max-h-full max-w-full object-contain ${imgColorCls}`}
          />
        ) : (
          <span className="truncate text-center font-poppins text-xs font-[600] text-slate-400 transition-colors duration-300 group-hover:text-slate-700">
            {logo.name || "Logo"}
          </span>
        )}
      </div>
    </div>
  );

  if (!safeUrl) {
    return <div className="w-full lg:w-[200px] lg:shrink-0">{inner}</div>;
  }

  if (safeUrl.startsWith("/")) {
    return (
      <Link
        href={safeUrl}
        aria-label={logo.name || "Visit link"}
        className="block w-full lg:w-[200px] lg:shrink-0"
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={safeUrl}
      target={safeUrl.startsWith("https://") ? "_blank" : undefined}
      rel={safeUrl.startsWith("https://") ? "noopener noreferrer" : undefined}
      aria-label={logo.name || "Visit link"}
      className="block w-full lg:w-[200px] lg:shrink-0"
    >
      {inner}
    </a>
  );
}

export type WallOfTrustBackground = "white" | "zinc-dotted" | "slate-800" | "brand" | "brand-dark";

export default function WallOfTrustBlock({
  title,
  highlightedWord,
  titleFontSizeMode = "auto",
  titleFontSizeMobile,
  titleFontSizeDesktop,
  subtitle,
  background = "white",
  enableCategoryTabs = true,
  logoColorMode = "hover",
  logos = [],
  isEditing = false,
}: {
  title: string;
  highlightedWord?: string;
  titleFontSizeMode?: "auto" | "custom";
  titleFontSizeMobile?: number;
  titleFontSizeDesktop?: number;
  subtitle?: string;
  background?: WallOfTrustBackground;
  enableCategoryTabs?: boolean;
  logoColorMode?: WallOfTrustLogoColorMode;
  logos: WallOfTrustLogo[];
  isEditing?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [inView, setInView] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing) return;
    const el = gridRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
      },
      {
        // Mulai animasi saat grid logo benar-benar masuk ke area pandang
        threshold: 0.2,
        rootMargin: "0px 0px -80px 0px",
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isEditing]);

  const visible = isEditing || inView;

  const filteredLogos = useMemo(() => {
    const safeList = Array.isArray(logos) ? logos : [];
    if (!enableCategoryTabs || activeTab === "all") return safeList;
    return safeList.filter((item) => item.category === activeTab);
  }, [logos, enableCategoryTabs, activeTab]);

  const desktopRows = useMemo(() => splitIntoRows(filteredLogos), [filteredLogos]);

  const isDarkBg =
    background === "slate-800" ||
    background === "brand" ||
    background === "brand-dark";
  const bgCls =
    background === "slate-800"
      ? "bg-slate-800 text-white"
      : background === "brand"
        ? "bg-[#145daa] text-white"
        : background === "brand-dark"
          ? "bg-[#002d63] text-white"
          : background === "zinc-dotted"
            ? "bg-zinc-100 text-slate-900"
            : "bg-white text-slate-900";

  const isCustomTitleSize = titleFontSizeMode === "custom";
  const fsMobile =
    titleFontSizeMobile !== undefined &&
    titleFontSizeMobile !== null &&
    Number(titleFontSizeMobile) > 0
      ? Math.min(96, Math.max(12, Number(titleFontSizeMobile)))
      : 28;
  const fsDesktop =
    titleFontSizeDesktop !== undefined &&
    titleFontSizeDesktop !== null &&
    Number(titleFontSizeDesktop) > 0
      ? Math.min(120, Math.max(12, Number(titleFontSizeDesktop)))
      : titleFontSizeMobile !== undefined &&
          titleFontSizeMobile !== null &&
          Number(titleFontSizeMobile) > 0
        ? fsMobile
        : 40;

  const titleSizeCls = isCustomTitleSize
    ? "text-[length:var(--wot-fs-sm)] lg:text-[length:var(--wot-fs-lg)]"
    : "text-3xl lg:text-[40px]";
  const titleColorCls = isDarkBg ? "text-white" : "text-slate-900";
  const highlightColorCls = isDarkBg ? "text-sky-400" : "text-[#145daa]";
  const subtitleColorCls = isDarkBg ? "text-slate-300" : "text-slate-600";

  return (
    <section className={`relative w-full py-12 lg:py-16 ${bgCls}`}>
      {background === "zinc-dotted" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:22px_22px] opacity-15"
        />
      )}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-4 sm:px-6 lg:px-8">
        {(title || highlightedWord || subtitle) && (
          <div className="flex max-w-2xl flex-col items-center gap-3 text-center">
            {(title || highlightedWord) && (
              <h2
                style={
                  isCustomTitleSize
                    ? {
                        ["--wot-fs-sm" as string]: `${fsMobile}px`,
                        ["--wot-fs-lg" as string]: `${fsDesktop}px`,
                      }
                    : undefined
                }
                className={`font-poppins font-[700] leading-tight ${titleSizeCls} ${titleColorCls}`}
              >
                {title}
                {highlightedWord ? (
                  <>
                    {title ? " " : ""}
                    <span className={`relative inline-block ${highlightColorCls}`}>
                      <span className="relative z-10">{highlightedWord}</span>
                    </span>
                  </>
                ) : null}
              </h2>
            )}
            {subtitle && (
              <p
                className={`whitespace-pre-line font-poppins text-sm leading-relaxed sm:text-base ${subtitleColorCls}`}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}

        {enableCategoryTabs && (
          <div
            role="tablist"
            aria-label="Filter logo berdasarkan kategori"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.value)}
                  className={`cursor-pointer rounded-full px-4 py-2 font-poppins text-xs font-[600] transition-colors sm:text-sm ${
                    isActive
                      ? background === "brand" || background === "brand-dark"
                        ? "bg-white text-[#145daa] shadow-xs"
                        : "bg-[#145daa] text-white shadow-xs"
                      : isDarkBg
                        ? "border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white"
                        : "border border-zinc-200 bg-zinc-50 text-slate-600 hover:border-[#145daa]/40 hover:text-[#145daa]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {filteredLogos.length === 0 ? (
          <div
            className={`flex min-h-[140px] w-full items-center justify-center rounded-2xl border border-dashed px-6 text-center font-poppins text-xs ${
              isDarkBg
                ? "border-white/20 bg-white/5 text-slate-300"
                : "border-zinc-300 bg-zinc-50 text-slate-500"
            }`}
          >
            Belum ada logo pada kategori ini.
          </div>
        ) : (
          <div ref={gridRef} className="w-full">
            {/* Mobile (2 cols) & Tablet (3 cols) */}
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:hidden">
              {filteredLogos.map((logo, idx) => (
                <LogoCard
                  key={`${logo.name}-${idx}`}
                  logo={logo}
                  index={idx}
                  visible={visible}
                  colorMode={logoColorMode}
                />
              ))}
            </div>

            {/* Desktop: Static staggered brick rows */}
            <div className="hidden w-full flex-col gap-4 overflow-hidden py-1 lg:flex">
              {desktopRows.map((row, rowIdx) => {
                const offsetCls =
                  desktopRows.length > 1
                    ? rowIdx % 2 === 1
                      ? "translate-x-6"
                      : "-translate-x-6"
                    : "";

                const globalStart = desktopRows
                  .slice(0, rowIdx)
                  .reduce((sum, r) => sum + r.length, 0);

                return (
                  <div
                    key={rowIdx}
                    className={`flex items-center justify-center gap-4 ${offsetCls}`}
                  >
                    {row.map((logo, colIdx) => (
                      <LogoCard
                        key={`${logo.name}-${rowIdx}-${colIdx}`}
                        logo={logo}
                        index={globalStart + colIdx}
                        visible={visible}
                        colorMode={logoColorMode}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
