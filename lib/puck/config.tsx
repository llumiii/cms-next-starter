import type { Config, Slot } from "@puckeditor/core";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Globe,
  Handshake,
  Headphones,
  Heart,
  HeartHandshake,
  Laptop,
  Layers,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Rocket,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Truck,
  Users,
  Wrench,
  Zap,
  Computer,
  HouseCog,
  GraphStar,
  Headset,
  type LucideIcon,
} from "lucide-react";
import ImageUploadField from "./ImageUploadField";
import HrefField from "./HrefField";
import { isSafeImageSrc, isSafePageHref } from "./validation";
import ImageCarousel, {
  type CarouselSize,
  type CarouselVariant,
} from "@/components/Carousel";
import WallOfTrustBlock, {
  type WallOfTrustBackground,
  type WallOfTrustCategory,
  type WallOfTrustLogo,
  type WallOfTrustLogoColorMode,
} from "./WallOfTrustBlock";
import {
  DEFAULT_NAV_ITEMS,
  type PublicNavItem,
} from "@/lib/navigation/defaults";
import { ChevronRight } from "lucide-react";

const LUCIDE_ICON_MAP = {
  ShieldCheck,
  HeartHandshake,
  Users,
  Award,
  TrendingUp,
  Handshake,
  Wrench,
  Smartphone,
  Laptop,
  Cpu,
  Globe,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Star,
  Sparkles,
  Building2,
  Briefcase,
  Headphones,
  Truck,
  Settings,
  Layers,
  Target,
  Lightbulb,
  Rocket,
  Zap,
  Heart,
  FileText,
  Calendar,
  ArrowRight,
  Computer,
  HouseCog,
  GraphStar,
  Headset
} satisfies Record<string, LucideIcon>;

type LucideIconName = keyof typeof LUCIDE_ICON_MAP;

const LUCIDE_ICON_OPTIONS: { label: string; value: LucideIconName }[] = [
  { label: "Shield Check (Integritas)", value: "ShieldCheck" },
  { label: "Heart Handshake (Komitmen)", value: "HeartHandshake" },
  { label: "Users (Tim / Orang)", value: "Users" },
  { label: "Award (Penghargaan)", value: "Award" },
  { label: "Trending Up (Pertumbuhan)", value: "TrendingUp" },
  { label: "Handshake (Kemitraan)", value: "Handshake" },
  { label: "Wrench (Perbaikan / Servis)", value: "Wrench" },
  { label: "Smartphone", value: "Smartphone" },
  { label: "Laptop", value: "Laptop" },
  { label: "CPU / Hardware", value: "Cpu" },
  { label: "Globe (Regional / Global)", value: "Globe" },
  { label: "Map Pin (Lokasi)", value: "MapPin" },
  { label: "Phone (Telepon)", value: "Phone" },
  { label: "Mail (Email)", value: "Mail" },
  { label: "Clock (Waktu / Cepat)", value: "Clock" },
  { label: "Check Circle (Terverifikasi)", value: "CheckCircle2" },
  { label: "Star (Unggulan)", value: "Star" },
  { label: "Sparkles (Inovasi)", value: "Sparkles" },
  { label: "Building (Perusahaan)", value: "Building2" },
  { label: "Briefcase (Karier / Bisnis)", value: "Briefcase" },
  { label: "Headphones (Customer Care)", value: "Headphones" },
  { label: "Truck (Pengiriman / Logistik)", value: "Truck" },
  { label: "Settings (Sistem / Proses)", value: "Settings" },
  { label: "Layers (Layanan Terpadu)", value: "Layers" },
  { label: "Target (Visi / Misi)", value: "Target" },
  { label: "Lightbulb (Ide / Solusi)", value: "Lightbulb" },
  { label: "Rocket (Peluncuran)", value: "Rocket" },
  { label: "Zap (Cepat / Energi)", value: "Zap" },
  { label: "Heart (Peduli / CSR)", value: "Heart" },
  { label: "File Text (Dokumen)", value: "FileText" },
  { label: "Calendar (Jadwal)", value: "Calendar" },
  { label: "Arrow Right (Panah)", value: "ArrowRight" },
  { label: "Komputer", value: "Computer" },
  { label: "Home Repair", value: "HouseCog" },
  { label: "Jaringan", value: "GraphStar" },
  { label: "Support", value: "Headset" },
];

type ColumnAlign = {
  vertical?: "start" | "center" | "end";
  horizontal?: "stretch" | "left" | "center" | "right";
  gap?: "none" | "sm" | "md" | "lg";
};

const createColumnAlignField = (label: string) =>
  ({
    type: "object",
    label,
    objectFields: {
      vertical: {
        type: "select",
        label: "Vertikal",
        options: [
          { label: "Atas (Start)", value: "start" },
          { label: "Tengah (Center)", value: "center" },
          { label: "Bawah (End)", value: "end" },
        ],
      },
      horizontal: {
        type: "select",
        label: "Horizontal",
        options: [
          { label: "Penuh (Stretch)", value: "stretch" },
          { label: "Kiri (Start)", value: "left" },
          { label: "Tengah (Center)", value: "center" },
          { label: "Kanan (End)", value: "right" },
        ],
      },
      gap: {
        type: "select",
        label: "Jarak Antar Konten (Gap)",
        options: [
          { label: "Tanpa Gap", value: "none" },
          { label: "Kecil (12px)", value: "sm" },
          { label: "Sedang (20px)", value: "md" },
          { label: "Besar (32px)", value: "lg" },
        ],
      },
    },
  }) as const;

function getColumnAlignClasses(align?: ColumnAlign) {
  const verticalCls =
    align?.vertical === "center"
      ? "justify-center"
      : align?.vertical === "end"
        ? "justify-end"
        : "justify-start";

  const horizontalCls =
    align?.horizontal === "left"
      ? "items-start text-left"
      : align?.horizontal === "center"
        ? "items-center text-center"
        : align?.horizontal === "right"
          ? "items-end text-right"
          : "items-stretch";

  const gapCls =
    align?.gap === "sm"
      ? "gap-3"
      : align?.gap === "md"
        ? "gap-5"
        : align?.gap === "lg"
          ? "gap-8"
          : "gap-0";

  return {
    wrapper: `flex h-full min-w-0 flex-col ${verticalCls}`,
    slot: `flex h-full min-h-full w-full flex-1 flex-col ${verticalCls} ${horizontalCls} ${gapCls}`,
  };
}

const OUTLINE_NAME_FIELD = {
  type: "text",
  label: "Nama Blok (Outline)",
  placeholder: "Opsional, untuk memudahkan di Outline",
} as const;

export type PuckBlocks = {
  Hero: {
    outlineName?: string;
    title: string;
    subtitle: string;
    backgroundImage: string;
    overlayOpacity: number;
    heightMode: "px" | "fullscreen";
    heightPx?: number;
    buttonLabel: string;
    buttonHref: string;
    secondaryButtonLabel?: string;
    secondaryButtonHref?: string;
  };
  Section: {
    outlineName?: string;
    anchorId?: string;
    background: "white" | "zinc-dotted" | "slate-800" | "brand" | "brand-dark";
    backgroundImage?: string;
    bgImagePosX?: string;
    bgImagePosY?: string;
    overlayColor?: string;
    overlayOpacity?: number;
    paddingY: "none" | "sm" | "md" | "lg";
    gap?: "none" | "sm" | "md" | "lg" | "xl";
    maxWidth: "5xl" | "7xl" | "96rem" | "full";
    visibility?: {
      mobile?: "show" | "hide";
      tablet?: "show" | "hide";
      desktop?: "show" | "hide";
    };
    content: Slot;
  };
  Columns: {
    outlineName?: string;
    columns: "2" | "3" | "4";
    direction?: "horizontal" | "horizontal-all" | "vertical";
    gap: "sm" | "md" | "lg";
    distribution?: "equal" | "custom";
    col1Width?: number;
    col2Width?: number;
    col3Width?: number;
    col4Width?: number;
    col1Align?: ColumnAlign;
    col2Align?: ColumnAlign;
    col3Align?: ColumnAlign;
    col4Align?: ColumnAlign;
    col1: Slot;
    col2: Slot;
    col3: Slot;
    col4: Slot;
  };
  Card: {
    outlineName?: string;
    style: "bordered" | "shadow" | "glass";
    padding: "sm" | "md" | "lg";
    gap: "none" | "sm" | "md" | "lg";
    align: "left" | "center" | "right";
    rounded: "lg" | "xl" | "2xl";
    content: Slot;
  };
  Overlay: {
    outlineName?: string;
    overlayStyle?: "solid" | "gradient-bottom" | "gradient-top";
    overlayColor?: string;
    overlayOpacity?: number;
    contentAlign?: {
      vertical?: "start" | "center" | "end";
      horizontal?: "stretch" | "left" | "center" | "right";
    };
    padding?: "none" | "sm" | "md" | "lg";
    gap?: "none" | "sm" | "md" | "lg";
    rounded?: "none" | "lg" | "xl" | "2xl";
    backgroundContent: Slot;
    overlayContent: Slot;
  };
  Icon: {
    outlineName?: string;
    name: LucideIconName;
    size: "sm" | "md" | "lg";
    style: "plain" | "box-blue" | "box-glass" | "circle-blue";
    color: "brand" | "sky" | "dark" | "white";
    align: "left" | "center" | "right";
  };
  Heading: {
    outlineName?: string;
    text: string;
    highlightedWord: string;
    highlightNewLine?: boolean;
    level: "h1" | "h2" | "h3";
    fontSizeMode?: "auto" | "custom";
    fontSizeMobile?: number;
    fontSizeDesktop?: number;
    align: "left" | "center" | "right";
    tone: "dark" | "light";
  };
  Text: {
    outlineName?: string;
    text: string;
    align: "left" | "center" | "right";
    tone: "dark" | "darker" | "brand" | "sky" | "light" | "white";
    fontSize?: "xs" | "sm" | "base" | "lg" | "xl" | "2xl";
    fontWeight?: "normal" | "medium" | "semibold" | "bold";
    lineHeight?: "snug" | "normal" | "relaxed" | "loose";
    italic?: "no" | "yes";
    widthMode?: "full" | "px";
    widthPx?: number;
  };
  Image: {
    outlineName?: string;
    src: string;
    alt: string;
    widthMode?: "full" | "px";
    widthPx?: number;
    widthMdPx?: number;
    widthLgPx?: number;
    heightMode?: "auto" | "px";
    heightPx?: number;
    heightMdPx?: number;
    heightLgPx?: number;
    align?: "left" | "center" | "right";
    aspectRatio?: "auto" | "16/9" | "4/3" | "1/1";
    objectFit: "cover" | "contain";
    rounded: "none" | "lg" | "2xl";
  };
  Button: {
    outlineName?: string;
    label: string;
    href: string;
    variant: "primary" | "outline" | "red" | "outline-red" | "teal" | "outline-teal" | "light";
    size?: "xs" | "sm" | "md" | "lg";
    mobileSize?: "auto" | "xs" | "sm" | "md" | "lg";
    align: "left" | "center" | "right";
  };
  ExpandingCards: {
    outlineName?: string;
    heightPx?: number;
    heightMobilePx?: number;
    mobileWidthPercent?: number;
    cards: {
      title: string;
      description: string;
      image: string;
      imageAlt: string;
      imagePosX?: string;
      imagePosY?: string;
      buttonLabel: string;
      buttonHref: string;
    }[];
  };
  Carousel: {
    outlineName?: string;
    variant: CarouselVariant;
    size: CarouselSize;
    duration?: number;
    showCaption: "yes" | "no";
    items: {
      src: string;
      caption: string;
      title?: string;
      description?: string;
    }[];
  };
  WallOfTrust: {
    outlineName?: string;
    background?: WallOfTrustBackground;
    title: string;
    highlightedWord?: string;
    titleFontSizeMode?: "auto" | "custom";
    titleFontSizeMobile?: number;
    titleFontSizeDesktop?: number;
    subtitle: string;
    enableCategoryTabs: boolean;
    logoColorMode?: WallOfTrustLogoColorMode;
    logos: WallOfTrustLogo[];
  };
  Footer: {
    outlineName?: string;
    background?: "white" | "zinc-dotted" | "slate-800" | "brand" | "brand-dark";
    logoSrc?: string;
    brandName?: string;
    address?: string;
    phone?: string;
    showMap?: boolean;
    mapUrl?: string;
  };
  Spacer: {
    outlineName?: string;
    size: "sm" | "md" | "lg" | "xl";
    background?: "transparent" | "white" | "zinc-dotted" | "slate-800";
    visibility?: {
      mobile?: "show" | "hide";
      tablet?: "show" | "hide";
      desktop?: "show" | "hide";
    };
  };
};

function SafeLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  const trimmed = (href ?? "").trim();
  if (!isSafePageHref(trimmed)) {
    return <span className={className}>{children}</span>;
  }

  if (trimmed.startsWith("/")) {
    return (
      <Link href={trimmed} className={className}>
        {children}
      </Link>
    );
  }

  if (trimmed.startsWith("https://")) {
    return (
      <a
        href={trimmed}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <a href={trimmed} className={className}>
      {children}
    </a>
  );
}

const ALIGN_TEXT = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const ALIGN_FLEX = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
} as const;

export const puckConfig: Config<PuckBlocks> = {
  categories: {
    layout: {
      title: "Layout",
      components: ["Hero", "Section", "Columns", "Card", "Overlay", "Footer", "Spacer"],
    },
    content: {
      title: "Konten",
      components: [
        "Heading",
        "Text",
        "Image",
        "Icon",
        "Carousel",
        "WallOfTrust",
        "ExpandingCards",
        "Button",
      ],
    },
  },
  components: {
    Hero: {
      label: "Hero Banner",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        title: { type: "textarea", label: "Judul" },
        subtitle: { type: "textarea", label: "Subjudul" },
        backgroundImage: {
          type: "custom",
          label: "Gambar Latar",
          render: ({ value, onChange }) => (
            <ImageUploadField
              label="Gambar Latar"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        overlayOpacity: {
          type: "select",
          label: "Gelap Overlay",
          options: [
            { label: "0% (Tanpa overlay)", value: 0 },
            { label: "20%", value: 20 },
            { label: "40%", value: 40 },
            { label: "50%", value: 50 },
            { label: "60%", value: 60 },
            { label: "75%", value: 75 },
          ],
        },
        heightMode: {
          type: "radio",
          label: "Tinggi Hero",
          options: [
            { label: "Custom (px)", value: "px" },
            { label: "Full Screen (100dvh)", value: "fullscreen" },
          ],
        },
        heightPx: {
          type: "number",
          label: "Tinggi (px)",
          placeholder: "520",
        },
        buttonLabel: { type: "text", label: "Teks Tombol (opsional)" },
        buttonHref: {
          type: "custom",
          label: "Link Tombol (opsional)",
          render: ({ value, onChange }) => (
            <HrefField
              label="Link Tombol (opsional)"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        secondaryButtonLabel: {
          type: "text",
          label: "Teks Tombol Kedua (opsional)",
        },
        secondaryButtonHref: {
          type: "custom",
          label: "Link Tombol Kedua (opsional)",
          render: ({ value, onChange }) => (
            <HrefField
              label="Link Tombol Kedua (opsional)"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
      },
      resolveFields: (data, { fields }) => {
        if (data.props.heightMode === "fullscreen") {
          const { heightPx: _unused, ...rest } = fields;
          void _unused;
          return rest;
        }
        return fields;
      },
      defaultProps: {
        title: "Investing in Tomorrow",
        subtitle:
          "Solusi layanan purna jual terpadu untuk brand teknologi dan elektronik di Asia Tenggara.",
        backgroundImage: "",
        overlayOpacity: 50,
        heightMode: "px",
        heightPx: 520,
        buttonLabel: "Tentang Kami",
        buttonHref: "/about-us",
        secondaryButtonLabel: "",
        secondaryButtonHref: "",
      },
      render: ({
        title,
        subtitle,
        backgroundImage,
        overlayOpacity,
        heightMode,
        heightPx,
        buttonLabel,
        buttonHref,
        secondaryButtonLabel,
        secondaryButtonHref,
      }) => {
        const bgSrc =
          backgroundImage && isSafeImageSrc(backgroundImage)
            ? backgroundImage
            : null;
        const opacity = Math.min(90, Math.max(0, Number(overlayOpacity) || 0)) / 100;
        const isFullScreen = heightMode === "fullscreen";
        const clampedPx = Math.min(2000, Math.max(200, Number(heightPx) || 520));

        return (
          <section
            className={`relative flex w-full items-center justify-center overflow-hidden bg-slate-900 px-4 py-20 sm:px-6 lg:px-8 ${
              isFullScreen ? "min-h-dvh" : ""
            }`}
            style={isFullScreen ? undefined : { minHeight: `${clampedPx}px` }}
          >
            {bgSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bgSrc}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-slate-950"
              style={{ opacity }}
            />
            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-6 text-center">
              <h1 className="whitespace-pre-line font-poppins text-3xl font-[700] leading-tight text-white sm:text-4xl lg:text-6xl">
                {title}
              </h1>
              {subtitle && (
                <p className="max-w-2xl whitespace-pre-line font-poppins text-base leading-relaxed text-slate-200 sm:text-lg">
                  {subtitle}
                </p>
              )}
              {((buttonLabel && buttonHref && isSafePageHref(buttonHref)) ||
                (secondaryButtonLabel &&
                  secondaryButtonHref &&
                  isSafePageHref(secondaryButtonHref))) && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                  {buttonLabel && buttonHref && isSafePageHref(buttonHref) && (
                    <SafeLink
                      href={buttonHref}
                      className="inline-flex items-center justify-center rounded-lg bg-[#145daa] px-6 py-3 font-poppins text-sm font-[600] text-white transition-colors hover:bg-[#0f4a8a]"
                    >
                      {buttonLabel}
                    </SafeLink>
                  )}
                  {secondaryButtonLabel &&
                    secondaryButtonHref &&
                    isSafePageHref(secondaryButtonHref) && (
                      <SafeLink
                        href={secondaryButtonHref}
                        className="inline-flex items-center justify-center rounded-lg border border-white/40 bg-white/10 px-6 py-3 font-poppins text-sm font-[600] text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                      >
                        {secondaryButtonLabel}
                      </SafeLink>
                    )}
                </div>
              )}
            </div>
          </section>
        );
      },
    },

    Section: {
      label: "Section",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        anchorId: {
          type: "text",
          label: "Anchor ID (opsional, untuk #link)",
          placeholder: "contoh: layanan",
        },
        background: {
          type: "select",
          label: "Latar Belakang",
          options: [
            { label: "Putih", value: "white" },
            { label: "Abu-abu Bertitik (Zinc Dotted)", value: "zinc-dotted" },
            { label: "Gelap (Slate 800)", value: "slate-800" },
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Gelap (#002d63)", value: "brand-dark" },
          ],
        },
        backgroundImage: {
          type: "custom",
          label: "Gambar Latar (opsional)",
          render: ({ value, onChange }) => (
            <ImageUploadField
              label="Gambar Latar (opsional)"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        bgImagePosX: {
          type: "select",
          label: "Posisi Horizontal Gambar",
          options: [
            { label: "Kiri (0%)", value: "0%" },
            { label: "Agak Kiri (25%)", value: "25%" },
            { label: "Tengah (50%)", value: "50%" },
            { label: "Agak Kanan (75%)", value: "75%" },
            { label: "Kanan (100%)", value: "100%" },
          ],
        },
        bgImagePosY: {
          type: "select",
          label: "Posisi Vertikal Gambar",
          options: [
            { label: "Atas (0%)", value: "0%" },
            { label: "Agak Atas (25%)", value: "25%" },
            { label: "Tengah (50%)", value: "50%" },
            { label: "Agak Bawah (75%)", value: "75%" },
            { label: "Bawah (100%)", value: "100%" },
          ],
        },
        overlayColor: {
          type: "custom",
          label: "Warna Overlay",
          render: ({ value, onChange }) => {
            const safeVal = /^#[0-9a-fA-F]{6}$/.test(value ?? "")
              ? (value as string)
              : "#0f172a";
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#18181b" }}>
                  Warna Overlay
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="color"
                    value={safeVal}
                    onChange={(e) => onChange(e.target.value)}
                    style={{
                      width: 38,
                      height: 32,
                      padding: 2,
                      borderRadius: 6,
                      border: "1px solid #d4d4d8",
                      background: "#fff",
                      cursor: "pointer",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      fontFamily: "monospace",
                      color: "#3f3f46",
                    }}
                  >
                    {safeVal}
                  </span>
                </div>
              </div>
            );
          },
        },
        overlayOpacity: {
          type: "select",
          label: "Opasitas Overlay",
          options: [
            { label: "0% (Tanpa overlay)", value: 0 },
            { label: "20%", value: 20 },
            { label: "30%", value: 30 },
            { label: "40%", value: 40 },
            { label: "50%", value: 50 },
            { label: "60%", value: 60 },
            { label: "75%", value: 75 },
            { label: "85%", value: 85 },
          ],
        },
        paddingY: {
          type: "select",
          label: "Jarak Vertikal",
          options: [
            { label: "Tidak ada", value: "none" },
            { label: "Kecil", value: "sm" },
            { label: "Sedang", value: "md" },
            { label: "Besar", value: "lg" },
          ],
        },
        gap: {
          type: "select",
          label: "Jarak Antar Konten (Gap)",
          options: [
            { label: "Tanpa Gap", value: "none" },
            { label: "Kecil (16px)", value: "sm" },
            { label: "Sedang (24-32px)", value: "md" },
            { label: "Besar (40-48px)", value: "lg" },
            { label: "Ekstra Besar (56-64px)", value: "xl" },
          ],
        },
        maxWidth: {
          type: "select",
          label: "Lebar Maksimal Konten",
          options: [
            { label: "Sedang (5xl)", value: "5xl" },
            { label: "Standar (7xl)", value: "7xl" },
            { label: "Lebar (96rem)", value: "96rem"},
            { label: "Penuh", value: "full" },
          ],
        },
        visibility: {
          type: "object",
          label: "Tampilkan di Layar",
          objectFields: {
            mobile: {
              type: "radio",
              label: "Mobile / sm (< 768px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
            tablet: {
              type: "radio",
              label: "Tablet / md (768–1023px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
            desktop: {
              type: "radio",
              label: "Desktop / lg (≥ 1024px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
          },
        },
        content: { type: "slot", label: "Konten" },
      },
      resolveFields: (data, { fields }) => {
        if (!data.props.backgroundImage) {
          const next = { ...fields };
          delete next.bgImagePosX;
          delete next.bgImagePosY;
          delete next.overlayColor;
          delete next.overlayOpacity;
          return next;
        }
        return fields;
      },
      defaultProps: {
        anchorId: "",
        background: "white",
        backgroundImage: "",
        bgImagePosX: "50%",
        bgImagePosY: "50%",
        overlayColor: "#0f172a",
        overlayOpacity: 50,
        paddingY: "md",
        gap: "md",
        maxWidth: "7xl",
        visibility: {
          mobile: "show",
          tablet: "show",
          desktop: "show",
        },
        content: [],
      },
      render: ({
        anchorId,
        background,
        backgroundImage,
        bgImagePosX,
        bgImagePosY,
        overlayColor,
        overlayOpacity,
        paddingY,
        gap,
        maxWidth,
        visibility,
        content: Content,
        puck,
      }) => {
        const cleanAnchor = (anchorId ?? "")
          .trim()
          .replace(/^#+/, "")
          .replace(/\s+/g, "-")
          .replace(/[^a-zA-Z0-9_-]/g, "");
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
        const padCls =
          paddingY === "none"
            ? "py-0"
            : paddingY === "sm"
              ? "py-8 lg:py-10"
              : paddingY === "lg"
                ? "py-16 lg:py-24"
                : "py-12 lg:py-16";
        const gapCls =
          gap === "none"
            ? "gap-0"
            : gap === "sm"
              ? "gap-4"
              : gap === "lg"
                ? "gap-10 lg:gap-12"
                : gap === "xl"
                  ? "gap-14 lg:gap-16"
                  : "gap-6 lg:gap-8";
        const widthCls =
          maxWidth === "5xl"
            ? "max-w-5xl"
            : maxWidth === "96rem"
              ? "max-w-[96rem]"
              : maxWidth === "full"
                ? "max-w-none"
                : "max-w-7xl";

        const padXCls = maxWidth === "full" ? "" : "px-4 sm:px-6 lg:px-8";

        const hideMobile = visibility?.mobile === "hide";
        const hideTablet = visibility?.tablet === "hide";
        const hideDesktop = visibility?.desktop === "hide";
        const hiddenLabels = [
          hideMobile ? "sm" : null,
          hideTablet ? "md" : null,
          hideDesktop ? "lg" : null,
        ].filter(Boolean);

        // Di website publik benar-benar disembunyikan (display: none).
        // Di editor diredupkan (opacity-35) + badge agar tetap mudah diklik/diedit.
        const visibilityCls = puck?.isEditing
          ? [
              hideMobile ? "opacity-35" : "opacity-100",
              hideTablet ? "md:opacity-35" : "md:opacity-100",
              hideDesktop ? "lg:opacity-35" : "lg:opacity-100",
            ].join(" ")
          : hiddenLabels.length > 0
            ? [
                hideMobile ? "hidden" : "block",
                hideTablet ? "md:hidden" : "md:block",
                hideDesktop ? "lg:hidden" : "lg:block",
              ].join(" ")
            : "";

        const bgSrc =
          backgroundImage && isSafeImageSrc(backgroundImage)
            ? backgroundImage
            : null;
        const bgPosX = bgImagePosX || "50%";
        const bgPosY = bgImagePosY || "50%";
        const safeOverlayColor = /^#[0-9a-fA-F]{6}$/.test(overlayColor ?? "")
          ? (overlayColor as string)
          : "#0f172a";
        const overlayAlpha =
          Math.min(95, Math.max(0, Number(overlayOpacity) || 0)) / 100;

        return (
          <section
            id={cleanAnchor || undefined}
            className={`relative w-full scroll-mt-24 ${bgSrc ? "overflow-hidden" : ""} ${bgCls} ${visibilityCls}`}
          >
            {bgSrc && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bgSrc}
                  alt=""
                  aria-hidden="true"
                  style={{ objectPosition: `${bgPosX} ${bgPosY}` }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                {overlayAlpha > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: safeOverlayColor,
                      opacity: overlayAlpha,
                    }}
                  />
                )}
              </>
            )}
            {puck?.isEditing && hiddenLabels.length > 0 && (
              <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-amber-800 shadow-xs">
                Tersembunyi di: {hiddenLabels.join(", ")}
              </div>
            )}
            {background === "zinc-dotted" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:22px_22px] opacity-15"
              />
            )}
            <div
              className={`relative z-10 mx-auto w-full ${widthCls} ${padXCls} ${padCls}`}
            >
              <Content className={`flex flex-col ${gapCls}`} />
            </div>
          </section>
        );
      },
    },

    Columns: {
      label: "Kolom",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        columns: {
          type: "radio",
          label: "Jumlah Kolom",
          options: [
            { label: "2 Kolom", value: "2" },
            { label: "3 Kolom", value: "3" },
            { label: "4 Kolom", value: "4" },
          ],
        },
        direction: {
          type: "radio",
          label: "Arah Susunan",
          options: [
            { label: "Horizontal (Vertikal di Mobile)", value: "horizontal" },
            { label: "Horizontal (Semua Layar)", value: "horizontal-all" },
            { label: "Vertikal (Semua Layar)", value: "vertical" },
          ],
        },
        gap: {
          type: "select",
          label: "Jarak Antar Kolom",
          options: [
            { label: "Kecil", value: "sm" },
            { label: "Sedang", value: "md" },
            { label: "Besar", value: "lg" },
          ],
        },
        distribution: {
          type: "radio",
          label: "Lebar Kolom",
          options: [
            { label: "Sama Rata", value: "equal" },
            { label: "Custom (% / rasio)", value: "custom" },
          ],
        },
        col1Width: {
          type: "number",
          label: "Lebar Kolom 1 (% / rasio)",
          placeholder: "50",
        },
        col2Width: {
          type: "number",
          label: "Lebar Kolom 2 (% / rasio)",
          placeholder: "50",
        },
        col3Width: {
          type: "number",
          label: "Lebar Kolom 3 (% / rasio)",
          placeholder: "33",
        },
        col4Width: {
          type: "number",
          label: "Lebar Kolom 4 (% / rasio)",
          placeholder: "25",
        },
        col1Align: createColumnAlignField("Perataan Kolom 1"),
        col2Align: createColumnAlignField("Perataan Kolom 2"),
        col3Align: createColumnAlignField("Perataan Kolom 3"),
        col4Align: createColumnAlignField("Perataan Kolom 4"),
        // Urutan terbalik sengaja karena defaultSlots() di @puckeditor/core mem-prepend setiap slot,
        // sehingga di Outline tampil berurutan: Kolom 1 → Kolom 2 → Kolom 3 → Kolom 4
        col4: { type: "slot", label: "Kolom 4" },
        col3: { type: "slot", label: "Kolom 3" },
        col2: { type: "slot", label: "Kolom 2" },
        col1: { type: "slot", label: "Kolom 1" },
      },
      resolveFields: (data, { fields }) => {
        const next = { ...fields };
        if (data.props.direction === "vertical") {
          delete next.distribution;
          delete next.col1Width;
          delete next.col2Width;
          delete next.col3Width;
          delete next.col4Width;
        } else if (data.props.distribution !== "custom") {
          delete next.col1Width;
          delete next.col2Width;
          delete next.col3Width;
          delete next.col4Width;
        } else if (data.props.columns === "2") {
          delete next.col3Width;
          delete next.col4Width;
        } else if (data.props.columns === "3") {
          delete next.col4Width;
        }

        if (data.props.columns === "2") {
          delete next.col3Align;
          delete next.col4Align;
        } else if (data.props.columns === "3") {
          delete next.col4Align;
        }

        return next;
      },
      defaultProps: {
        columns: "2",
        direction: "horizontal",
        gap: "md",
        distribution: "equal",
        col1Width: 50,
        col2Width: 50,
        col3Width: 33,
        col4Width: 25,
        col1Align: { vertical: "start", horizontal: "stretch", gap: "none" },
        col2Align: { vertical: "start", horizontal: "stretch", gap: "none" },
        col3Align: { vertical: "start", horizontal: "stretch", gap: "none" },
        col4Align: { vertical: "start", horizontal: "stretch", gap: "none" },
        col1: [],
        col2: [],
        col3: [],
        col4: [],
      },
      render: ({
        columns,
        direction,
        gap,
        distribution,
        col1Width,
        col2Width,
        col3Width,
        col4Width,
        col1Align,
        col2Align,
        col3Align,
        col4Align,
        col1: Col1,
        col2: Col2,
        col3: Col3,
        col4: Col4,
      }) => {
        const isVertical = direction === "vertical";
        const isHorizontalAll = direction === "horizontal-all";
        const isCustom = !isVertical && distribution === "custom";
        const clampWeight = (val: number | undefined) =>
          Math.min(1000, Math.max(1, Number(val) || 1));

        const activeWeights =
          columns === "4"
            ? [col1Width, col2Width, col3Width, col4Width]
            : columns === "3"
              ? [col1Width, col2Width, col3Width]
              : [col1Width, col2Width];

        const customTemplate = activeWeights
          .map((w) => `minmax(0, ${clampWeight(w)}fr)`)
          .join(" ");

        const gridCls = isVertical
          ? "grid-cols-1"
          : isHorizontalAll
            ? isCustom
              ? "grid-cols-[var(--cols-template)]"
              : columns === "4"
                ? "grid-cols-4"
                : columns === "3"
                  ? "grid-cols-3"
                  : "grid-cols-2"
            : isCustom
              ? columns === "4"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-[var(--cols-template)]"
                : "grid-cols-1 md:grid-cols-[var(--cols-template)]"
              : columns === "4"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
                : columns === "3"
                  ? "grid-cols-1 md:grid-cols-3"
                  : "grid-cols-1 md:grid-cols-2";

        const gapCls =
          gap === "sm"
            ? "gap-4"
            : gap === "lg"
              ? "gap-10 lg:gap-12"
              : "gap-6 lg:gap-8";

        const a1 = getColumnAlignClasses(col1Align);
        const a2 = getColumnAlignClasses(col2Align);
        const a3 = getColumnAlignClasses(col3Align);
        const a4 = getColumnAlignClasses(col4Align);

        return (
          <div
            style={
              isCustom
                ? { ["--cols-template" as string]: customTemplate }
                : undefined
            }
            className={`grid w-full ${gridCls} ${gapCls}`}
          >
            <div className={a1.wrapper}>
              <Col1 className={a1.slot} />
            </div>
            <div className={a2.wrapper}>
              <Col2 className={a2.slot} />
            </div>
            {(columns === "3" || columns === "4") && (
              <div className={a3.wrapper}>
                <Col3 className={a3.slot} />
              </div>
            )}
            {columns === "4" && (
              <div className={a4.wrapper}>
                <Col4 className={a4.slot} />
              </div>
            )}
          </div>
        );
      },
    },

    Heading: {
      label: "Judul",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        text: { type: "text", label: "Teks Judul" },
        highlightedWord: { type: "text", label: "Kata Sorotan (opsional)" },
        highlightNewLine: {
          type: "radio",
          label: "Posisi Kata Sorotan",
          options: [
            { label: "Sebaris", value: false },
            { label: "Baris Baru", value: true },
          ],
        },
        level: {
          type: "select",
          label: "Level",
          options: [
            { label: "H1 (Besar)", value: "h1" },
            { label: "H2 (Section)", value: "h2" },
            { label: "H3 (Subjudul)", value: "h3" },
          ],
        },
        fontSizeMode: {
          type: "radio",
          label: "Ukuran Font",
          options: [
            { label: "Otomatis (Ikuti Level)", value: "auto" },
            { label: "Custom (px)", value: "custom" },
          ],
        },
        fontSizeMobile: {
          type: "number",
          label: "Ukuran Font Mobile (px)",
          placeholder: "28",
        },
        fontSizeDesktop: {
          type: "number",
          label: "Ukuran Font Desktop / lg (px)",
          placeholder: "40",
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
        tone: {
          type: "radio",
          label: "Warna Teks",
          options: [
            { label: "Gelap (latar terang)", value: "dark" },
            { label: "Terang (latar gelap)", value: "light" },
          ],
        },
      },
      resolveFields: (data, { fields }) => {
        if (data.props.fontSizeMode !== "custom") {
          const next = { ...fields };
          delete next.fontSizeMobile;
          delete next.fontSizeDesktop;
          return next;
        }
        return fields;
      },
      defaultProps: {
        text: "Our Core",
        highlightedWord: "Values",
        highlightNewLine: false,
        level: "h2",
        fontSizeMode: "auto",
        fontSizeMobile: 28,
        fontSizeDesktop: 40,
        align: "center",
        tone: "dark",
      },
      render: ({
        text,
        highlightedWord,
        highlightNewLine = false,
        level,
        fontSizeMode,
        fontSizeMobile,
        fontSizeDesktop,
        align,
        tone,
      }) => {
        const Tag = level;
        const isCustomSize = fontSizeMode === "custom";
        const defaultMobile = level === "h1" ? 32 : level === "h3" ? 20 : 28;
        const defaultDesktop = level === "h1" ? 48 : level === "h3" ? 24 : 40;

        const fsMobile =
          fontSizeMobile !== undefined && fontSizeMobile !== null && Number(fontSizeMobile) > 0
            ? Math.min(96, Math.max(12, Number(fontSizeMobile)))
            : defaultMobile;
        const fsDesktop =
          fontSizeDesktop !== undefined && fontSizeDesktop !== null && Number(fontSizeDesktop) > 0
            ? Math.min(120, Math.max(12, Number(fontSizeDesktop)))
            : fontSizeMobile !== undefined && fontSizeMobile !== null && Number(fontSizeMobile) > 0
              ? fsMobile
              : defaultDesktop;

        const sizeCls = isCustomSize
          ? "text-[length:var(--heading-fs-sm)] lg:text-[length:var(--heading-fs-lg)]"
          : level === "h1"
            ? "text-3xl sm:text-4xl lg:text-5xl"
            : level === "h3"
              ? "text-xl sm:text-2xl"
              : "text-3xl lg:text-[40px]";
        const baseColor = tone === "light" ? "text-white" : "text-slate-900";
        const accentColor = tone === "light" ? "text-sky-400" : "text-[#145daa]";

        return (
          <Tag
            style={
              isCustomSize
                ? {
                    ["--heading-fs-sm" as string]: `${fsMobile}px`,
                    ["--heading-fs-lg" as string]: `${fsDesktop}px`,
                  }
                : undefined
            }
            className={`font-poppins font-[700] leading-tight ${sizeCls} ${baseColor} ${ALIGN_TEXT[align]}`}
          >
            {text}
            {highlightedWord ? (
              <>
                {text && !highlightNewLine ? " " : ""}
                <span
                  className={`relative ${highlightNewLine ? "block" : "inline-block"} ${accentColor}`}
                >
                  <span className="relative z-10">{highlightedWord}</span>
                </span>
              </>
            ) : null}
          </Tag>
        );
      },
    },

    Text: {
      label: "Paragraf",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        text: { type: "textarea", label: "Isi Teks" },
        fontSize: {
          type: "select",
          label: "Ukuran Font",
          options: [
            { label: "Sangat Kecil (12px)", value: "xs" },
            { label: "Kecil (14px)", value: "sm" },
            { label: "Standar (14–16px)", value: "base" },
            { label: "Sedang (16–18px)", value: "lg" },
            { label: "Besar (18–20px)", value: "xl" },
            { label: "Sangat Besar (20–24px)", value: "2xl" },
          ],
        },
        fontWeight: {
          type: "select",
          label: "Ketebalan Font",
          options: [
            { label: "Normal (400)", value: "normal" },
            { label: "Medium (500)", value: "medium" },
            { label: "Semi Bold (600)", value: "semibold" },
            { label: "Bold (700)", value: "bold" },
          ],
        },
        lineHeight: {
          type: "select",
          label: "Tinggi Baris (Line Height)",
          options: [
            { label: "Rapat", value: "snug" },
            { label: "Normal", value: "normal" },
            { label: "Lega (Default)", value: "relaxed" },
            { label: "Sangat Lega", value: "loose" },
          ],
        },
        italic: {
          type: "radio",
          label: "Gaya Miring (Italic)",
          options: [
            { label: "Normal", value: "no" },
            { label: "Miring", value: "yes" },
          ],
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
        tone: {
          type: "select",
          label: "Warna Teks",
          options: [
            { label: "Abu-abu Gelap (Default)", value: "dark" },
            { label: "Hitam / Slate 900", value: "darker" },
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Terang (Sky)", value: "sky" },
            { label: "Abu-abu Terang (Latar Gelap)", value: "light" },
            { label: "Putih (Latar Gelap)", value: "white" },
          ],
        },
        widthMode: {
          type: "radio",
          label: "Lebar Paragraf",
          options: [
            { label: "Penuh (100%)", value: "full" },
            { label: "Custom (px)", value: "px" },
          ],
        },
        widthPx: {
          type: "number",
          label: "Lebar Maksimal (px)",
          placeholder: "680",
        },
      },
      resolveFields: (data, { fields }) => {
        if (data.props.widthMode !== "px") {
          const { widthPx: _unused, ...rest } = fields;
          void _unused;
          return rest;
        }
        return fields;
      },
      defaultProps: {
        text: "Tulis deskripsi atau informasi perusahaan di sini.",
        fontSize: "base",
        fontWeight: "normal",
        lineHeight: "relaxed",
        italic: "no",
        align: "left",
        tone: "dark",
        widthMode: "full",
        widthPx: 680,
      },
      render: ({
        text,
        fontSize,
        fontWeight,
        lineHeight,
        italic,
        align,
        tone,
        widthMode,
        widthPx,
      }) => {
        const sizeCls =
          fontSize === "xs"
            ? "text-xs"
            : fontSize === "sm"
              ? "text-sm"
              : fontSize === "lg"
                ? "text-base sm:text-lg"
                : fontSize === "xl"
                  ? "text-lg sm:text-xl"
                  : fontSize === "2xl"
                    ? "text-xl sm:text-2xl"
                    : "text-sm sm:text-base";

        const weightCls =
          fontWeight === "medium"
            ? "font-medium"
            : fontWeight === "semibold"
              ? "font-semibold"
              : fontWeight === "bold"
                ? "font-bold"
                : "font-normal";

        const leadingCls =
          lineHeight === "snug"
            ? "leading-snug"
            : lineHeight === "normal"
              ? "leading-normal"
              : lineHeight === "loose"
                ? "leading-loose"
                : "leading-relaxed";

        const italicCls = italic === "yes" ? "italic" : "";

        const colorCls =
          tone === "darker"
            ? "text-slate-900"
            : tone === "brand"
              ? "text-[#145daa]"
              : tone === "sky"
                ? "text-sky-400"
                : tone === "light"
                  ? "text-slate-200"
                  : tone === "white"
                    ? "text-white"
                    : "text-slate-600";

        const isPx = widthMode === "px";
        const clampedPx = Math.min(1600, Math.max(120, Number(widthPx) || 680));

        return (
          <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
            <p
              style={isPx ? { maxWidth: `${clampedPx}px` } : undefined}
              className={`w-full whitespace-pre-line font-poppins ${sizeCls} ${weightCls} ${leadingCls} ${italicCls} ${colorCls} ${ALIGN_TEXT[align]}`}
            >
              {text}
            </p>
          </div>
        );
      },
    },

    Image: {
      label: "Gambar",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        src: {
          type: "custom",
          label: "Gambar",
          render: ({ value, onChange }) => (
            <ImageUploadField
              label="Unggah Gambar"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        alt: { type: "text", label: "Teks Alternatif (Alt)" },
        widthMode: {
          type: "radio",
          label: "Lebar Gambar",
          options: [
            { label: "Penuh (100%)", value: "full" },
            { label: "Custom (px)", value: "px" },
          ],
        },
        widthPx: {
          type: "number",
          label: "Lebar Mobile / Default (px)",
          placeholder: "320",
        },
        widthMdPx: {
          type: "number",
          label: "Lebar Tablet / md (px, opsional)",
          placeholder: "Ikuti Mobile",
        },
        widthLgPx: {
          type: "number",
          label: "Lebar Desktop / lg (px, opsional)",
          placeholder: "Ikuti Tablet",
        },
        heightMode: {
          type: "radio",
          label: "Tinggi Gambar",
          options: [
            { label: "Otomatis (Ikuti Rasio)", value: "auto" },
            { label: "Custom (px)", value: "px" },
          ],
        },
        heightPx: {
          type: "number",
          label: "Tinggi Mobile / Default (px)",
          placeholder: "240",
        },
        heightMdPx: {
          type: "number",
          label: "Tinggi Tablet / md (px, opsional)",
          placeholder: "Ikuti Mobile",
        },
        heightLgPx: {
          type: "number",
          label: "Tinggi Desktop / lg (px, opsional)",
          placeholder: "Ikuti Tablet",
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
        aspectRatio: {
          type: "select",
          label: "Rasio Aspek",
          options: [
            { label: "Otomatis", value: "auto" },
            { label: "16:9 (Lanskap)", value: "16/9" },
            { label: "4:3", value: "4/3" },
            { label: "1:1 (Persegi)", value: "1/1" },
          ],
        },
        objectFit: {
          type: "radio",
          label: "Penyesuaian",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
          ],
        },
        rounded: {
          type: "select",
          label: "Sudut Membulat",
          options: [
            { label: "Tanpa", value: "none" },
            { label: "Sedang (lg)", value: "lg" },
            { label: "Besar (2xl)", value: "2xl" },
          ],
        },
      },
      resolveFields: (data, { fields }) => {
        const next = { ...fields };
        if (data.props.widthMode !== "px") {
          delete next.widthPx;
          delete next.widthMdPx;
          delete next.widthLgPx;
        }
        if (data.props.heightMode !== "px") {
          delete next.heightPx;
          delete next.heightMdPx;
          delete next.heightLgPx;
        } else {
          delete next.aspectRatio;
        }
        return next;
      },
      defaultProps: {
        src: "",
        alt: "",
        widthMode: "full",
        widthPx: 320,
        widthMdPx: undefined,
        widthLgPx: undefined,
        heightMode: "auto",
        heightPx: 240,
        heightMdPx: undefined,
        heightLgPx: undefined,
        align: "center",
        aspectRatio: "16/9",
        objectFit: "cover",
        rounded: "lg",
      },
      render: ({
        src,
        alt,
        widthMode,
        widthPx,
        widthMdPx,
        widthLgPx,
        heightMode,
        heightPx,
        heightMdPx,
        heightLgPx,
        align = "center",
        aspectRatio,
        objectFit,
        rounded,
      }) => {
        const isCustomWidth = widthMode === "px";
        const isCustomHeight = heightMode === "px";

        const clampW = (v: number | undefined, fallback: number) =>
          v !== undefined && v !== null && Number(v) > 0
            ? Math.min(1600, Math.max(40, Number(v)))
            : fallback;
        const clampH = (v: number | undefined, fallback: number) =>
          v !== undefined && v !== null && Number(v) > 0
            ? Math.min(1200, Math.max(40, Number(v)))
            : fallback;

        const wSm = clampW(widthPx, 320);
        const wMd = clampW(widthMdPx, wSm);
        const wLg = clampW(widthLgPx, wMd);

        const hSm = clampH(heightPx, 240);
        const hMd = clampH(heightMdPx, hSm);
        const hLg = clampH(heightLgPx, hMd);

        const ratioCls = isCustomHeight
          ? ""
          : aspectRatio === "16/9"
            ? "aspect-video"
            : aspectRatio === "4/3"
              ? "aspect-[4/3]"
              : aspectRatio === "1/1"
                ? "aspect-square"
                : "";
        const fitCls = objectFit === "contain" ? "object-contain" : "object-cover";
        const roundCls =
          rounded === "2xl"
            ? "rounded-2xl"
            : rounded === "lg"
              ? "rounded-lg"
              : "rounded-none";

        const responsiveSizeCls = [
          isCustomWidth
            ? "max-w-[var(--img-w-sm)] md:max-w-[var(--img-w-md)] lg:max-w-[var(--img-w-lg)]"
            : "",
          isCustomHeight
            ? "h-[var(--img-h-sm)] md:h-[var(--img-h-md)] lg:h-[var(--img-h-lg)]"
            : "",
        ]
          .filter(Boolean)
          .join(" ");

        const containerStyle: React.CSSProperties = {
          ...(isCustomWidth
            ? {
                ["--img-w-sm" as string]: `${wSm}px`,
                ["--img-w-md" as string]: `${wMd}px`,
                ["--img-w-lg" as string]: `${wLg}px`,
              }
            : {}),
          ...(isCustomHeight
            ? {
                ["--img-h-sm" as string]: `${hSm}px`,
                ["--img-h-md" as string]: `${hMd}px`,
                ["--img-h-lg" as string]: `${hLg}px`,
              }
            : {}),
        };

        const safeSrc = src && isSafeImageSrc(src) ? src : null;
        const hasConstrainedBox = isCustomHeight || Boolean(ratioCls);

        if (!safeSrc) {
          return (
            <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
              <div
                style={containerStyle}
                className={`relative flex w-full items-center justify-center border border-dashed border-zinc-300 bg-zinc-100 text-xs text-zinc-500 ${
                  hasConstrainedBox ? "" : "min-h-[180px]"
                } ${responsiveSizeCls} ${ratioCls} ${roundCls}`}
              >
                Pilih gambar di panel kanan
              </div>
            </div>
          );
        }

        return (
          <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
            <div
              style={containerStyle}
              className={`relative w-full overflow-hidden ${responsiveSizeCls} ${ratioCls} ${roundCls}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeSrc}
                alt={alt || ""}
                className={
                  hasConstrainedBox
                    ? `absolute inset-0 h-full w-full ${fitCls}`
                    : `h-auto w-full ${fitCls}`
                }
              />
            </div>
          </div>
        );
      },
    },

    Button: {
      label: "Tombol",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        label: { type: "text", label: "Label Tombol" },
        href: {
          type: "custom",
          label: "URL Tujuan",
          render: ({ value, onChange }) => (
            <HrefField
              label="URL Tujuan"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        variant: {
          type: "select",
          label: "Gaya",
          options: [
            { label: "Utama (Biru)", value: "primary" },
            { label: "Outline Biru", value: "outline" },
            { label: "Merah (#e62129)", value: "red" },
            { label: "Outline Merah (#e62129)", value: "outline-red" },
            { label: "Teal (#43b6a3)", value: "teal" },
            { label: "Outline Teal (#43b6a3)", value: "outline-teal" },
            { label: "Putih (untuk latar gelap)", value: "light" },
          ],
        },
        size: {
          type: "select",
          label: "Ukuran Desktop / sm+",
          options: [
            { label: "Sangat Kecil (XS)", value: "xs" },
            { label: "Kecil (SM)", value: "sm" },
            { label: "Sedang (MD - Default)", value: "md" },
            { label: "Besar (LG)", value: "lg" },
          ],
        },
        mobileSize: {
          type: "select",
          label: "Ukuran Mobile (< 640px)",
          options: [
            { label: "Ikuti Desktop", value: "auto" },
            { label: "Sangat Kecil (XS)", value: "xs" },
            { label: "Kecil (SM)", value: "sm" },
            { label: "Sedang (MD)", value: "md" },
            { label: "Besar (LG)", value: "lg" },
          ],
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
      },
      defaultProps: {
        label: "Pelajari Selengkapnya",
        href: "/about-us",
        variant: "primary",
        size: "md",
        mobileSize: "auto",
        align: "left",
      },
      render: ({ label, href, variant, size = "md", mobileSize = "auto", align }) => {
        const variantCls =
          variant === "outline"
            ? "border-2 border-[#145daa] bg-transparent text-[#145daa] hover:bg-[#145daa] hover:text-white"
            : variant === "red"
              ? "bg-[#e62129] text-white hover:bg-[#c51b22]"
              : variant === "outline-red"
                ? "border-2 border-[#e62129] bg-transparent text-[#e62129] hover:bg-[#e62129] hover:text-white"
                : variant === "teal"
                  ? "bg-[#43b6a3] text-white hover:bg-[#379d8c]"
                  : variant === "outline-teal"
                    ? "border-2 border-[#43b6a3] bg-transparent text-[#43b6a3] hover:bg-[#43b6a3] hover:text-white"
                    : variant === "light"
                      ? "bg-white text-[#145daa] hover:bg-slate-100"
                      : "bg-[#145daa] text-white hover:bg-[#0f4a8a]";

        const baseSizeCls = {
          xs: "px-3 py-1.5 text-xs",
          sm: "px-4 py-2 text-xs",
          md: "px-5 py-2.5 text-sm",
          lg: "px-7 py-3.5 text-base",
        };
        const smSizeCls = {
          xs: "sm:px-3 sm:py-1.5 sm:text-xs",
          sm: "sm:px-4 sm:py-2 sm:text-xs",
          md: "sm:px-5 sm:py-2.5 sm:text-sm",
          lg: "sm:px-7 sm:py-3.5 sm:text-base",
        };

        const effectiveMobile = mobileSize === "auto" ? size : mobileSize;
        const sizeCls =
          effectiveMobile === size
            ? baseSizeCls[size]
            : `${baseSizeCls[effectiveMobile]} ${smSizeCls[size]}`;

        return (
          <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
            <SafeLink
              href={href}
              className={`inline-flex items-center justify-center rounded-lg font-poppins font-[600] transition-colors ${sizeCls} ${variantCls}`}
            >
              {label || "Tombol"}
            </SafeLink>
          </div>
        );
      },
    },

    ExpandingCards: {
      label: "Expanding Image Cards",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        heightPx: {
          type: "number",
          label: "Tinggi Kartu Desktop / lg (px)",
          placeholder: "400",
        },
        heightMobilePx: {
          type: "number",
          label: "Tinggi Kartu Mobile (px, opsional)",
          placeholder: "Ikuti Desktop",
        },
        mobileWidthPercent: {
          type: "number",
          label: "Lebar Kartu Mobile (%)",
          placeholder: "85",
        },
        cards: {
          type: "array",
          label: "Daftar Kartu",
          getItemSummary: (item) => item.title || "Kartu",
          defaultItemProps: {
            title: "Judul Kartu",
            description: "Deskripsi singkat layanan atau fitur.",
            image: "",
            imageAlt: "",
            imagePosX: "50%",
            imagePosY: "50%",
            buttonLabel: "More details",
            buttonHref: "/about-us",
          },
          arrayFields: {
            title: { type: "text", label: "Judul" },
            description: { type: "textarea", label: "Deskripsi" },
            image: {
              type: "custom",
              label: "Gambar",
              render: ({ value, onChange }) => (
                <ImageUploadField
                  label="Gambar"
                  value={value ?? ""}
                  onChange={onChange}
                />
              ),
            },
            imageAlt: { type: "text", label: "Alt Gambar (opsional)" },
            imagePosX: {
              type: "select",
              label: "Posisi Horizontal Gambar (Preview)",
              options: [
                { label: "Kiri (0%)", value: "0%" },
                { label: "Agak Kiri (25%)", value: "25%" },
                { label: "Tengah (50%)", value: "50%" },
                { label: "Agak Kanan (75%)", value: "75%" },
                { label: "Kanan (100%)", value: "100%" },
              ],
            },
            imagePosY: {
              type: "select",
              label: "Posisi Vertikal Gambar (Preview)",
              options: [
                { label: "Atas (0%)", value: "0%" },
                { label: "Agak Atas (25%)", value: "25%" },
                { label: "Tengah (50%)", value: "50%" },
                { label: "Agak Bawah (75%)", value: "75%" },
                { label: "Bawah (100%)", value: "100%" },
              ],
            },
            buttonLabel: { type: "text", label: "Teks Tombol (opsional)" },
            buttonHref: {
              type: "custom",
              label: "Link Tombol (opsional)",
              render: ({ value, onChange }) => (
                <HrefField
                  label="Link Tombol (opsional)"
                  value={value ?? ""}
                  onChange={onChange}
                />
              ),
            },
          },
        },
      },
      defaultProps: {
        heightPx: 400,
        heightMobilePx: undefined,
        mobileWidthPercent: 85,
        cards: [
          {
            title: "Title",
            description: "Description",
            image: "",
            imageAlt: "",
            imagePosX: "50%",
            imagePosY: "50%",
            buttonLabel: "More details",
            buttonHref: "#",
          },
        ],
      },
      render: ({ heightPx, heightMobilePx, mobileWidthPercent, cards }) => {
        const desktopHeight = Math.min(800, Math.max(200, Number(heightPx) || 400));
        const mobileHeight =
          heightMobilePx !== undefined && heightMobilePx !== null && Number(heightMobilePx) > 0
            ? Math.min(800, Math.max(180, Number(heightMobilePx)))
            : desktopHeight;
        const mobileWidth =
          mobileWidthPercent !== undefined &&
          mobileWidthPercent !== null &&
          Number(mobileWidthPercent) > 0
            ? Math.min(100, Math.max(50, Number(mobileWidthPercent)))
            : 85;
        const list = Array.isArray(cards) ? cards : [];

        if (list.length === 0) {
          return (
            <div className="flex min-h-[200px] w-full items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-100 text-xs text-zinc-500">
              Tambahkan minimal satu kartu di panel kanan
            </div>
          );
        }

        return (
          <div
            style={{
              ["--ec-h-sm" as string]: `${mobileHeight}px`,
              ["--ec-h-lg" as string]: `${desktopHeight}px`,
            }}
            className="flex h-[var(--ec-h-sm)] w-full gap-4 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:h-[var(--ec-h-lg)] lg:snap-none lg:overflow-visible"
          >
            {list.map((card, index) => {
              const safeImg = card.image && isSafeImageSrc(card.image) ? card.image : null;
              const posX = card.imagePosX || "50%";
              const posY = card.imagePosY || "50%";
              const showButton =
                Boolean(card.buttonLabel?.trim()) &&
                Boolean(card.buttonHref?.trim()) &&
                isSafePageHref(card.buttonHref);

              return (
                <div
                  key={index}
                  style={{ ["--ec-w-sm" as string]: `${mobileWidth}%` }}
                  className="group relative isolate h-full w-[var(--ec-w-sm)] min-w-0 shrink-0 snap-center cursor-pointer overflow-hidden rounded-2xl bg-slate-800 sm:w-[60%] lg:w-auto lg:flex-1 lg:shrink lg:transition-[flex] lg:duration-500 lg:ease-in-out lg:hover:flex-[3]"
                >
                  {safeImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={safeImg}
                      alt={card.imageAlt || card.title}
                      style={{ ["--img-pos" as string]: `${posX} ${posY}` }}
                      className="absolute inset-0 -z-20 h-full w-full object-cover object-[var(--img-pos)] transition-[object-position] duration-500 ease-in-out lg:group-hover:object-left"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-20 bg-gradient-to-br from-slate-700 to-slate-900"
                    />
                  )}

                  {/* Gradient hover (desktop) */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-transparent via-black/40 to-black opacity-0 transition-opacity duration-500 lg:block lg:group-hover:opacity-100"
                  />

                  {/* Konten expand saat hover (desktop) */}
                  <div className="invisible absolute inset-y-0 right-0 hidden w-[55%] translate-x-8 flex-col justify-center p-6 text-white opacity-0 transition-[opacity,transform,visibility] delay-0 duration-300 ease-out lg:flex lg:group-hover:visible lg:group-hover:translate-x-0 lg:group-hover:opacity-100 lg:group-hover:delay-300">
                    <h3 className="font-poppins text-2xl font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="mt-3 font-poppins text-sm leading-relaxed text-white/90 drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)]">
                        {card.description}
                      </p>
                    )}
                    {showButton && (
                      <SafeLink
                        href={card.buttonHref}
                        className="mt-6 flex h-[42px] w-fit cursor-pointer items-center rounded-full bg-[#145daa] px-6 font-poppins text-sm font-[500] text-white transition-colors hover:bg-white hover:text-[#145daa]"
                      >
                        {card.buttonLabel}
                      </SafeLink>
                    )}
                  </div>

                  {/* Gradient bawah */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/50 to-transparent lg:h-40"
                  />

                  {/* Konten mobile: selalu tampil */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col p-5 text-white lg:hidden">
                    <h3 className="font-poppins text-xl font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,1)]">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="mt-2 font-poppins text-sm text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,1)]">
                        {card.description}
                      </p>
                    )}
                    {showButton && (
                      <SafeLink
                        href={card.buttonHref}
                        className="mt-4 flex h-[42px] w-fit items-center rounded-full bg-[#145daa] px-6 font-poppins text-sm font-[500] text-white active:bg-white active:text-[#145daa]"
                      >
                        {card.buttonLabel}
                      </SafeLink>
                    )}
                  </div>

                  {/* Konten default desktop (hilang saat hover) */}
                  <div className="pointer-events-none absolute bottom-0 left-0 hidden w-full min-w-0 translate-y-0 p-4 text-white opacity-100 drop-shadow-[0_2px_6px_rgba(0,0,0,1)] transition-[opacity,transform] duration-100 ease-in-out lg:block lg:group-hover:translate-y-40 lg:group-hover:opacity-0">
                    <div className="w-[300px] max-w-none">
                      <h3 className="font-poppins text-2xl font-bold">{card.title}</h3>
                      {card.description && (
                        <p className="mt-2 font-poppins">{card.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      },
    },

    Card: {
      label: "Card",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        style: {
          type: "select",
          label: "Gaya Kartu",
          options: [
            { label: "Bordered (Garis Tepi)", value: "bordered" },
            { label: "Shadow (Bayangan)", value: "shadow" },
            { label: "Glass (Kaca Transparan)", value: "glass" },
          ],
        },
        padding: {
          type: "select",
          label: "Padding",
          options: [
            { label: "Kecil (16px)", value: "sm" },
            { label: "Sedang (24px)", value: "md" },
            { label: "Besar (32px)", value: "lg" },
          ],
        },
        gap: {
          type: "select",
          label: "Jarak Antar Konten (Gap)",
          options: [
            { label: "Tanpa Gap", value: "none" },
            { label: "Kecil (12px)", value: "sm" },
            { label: "Sedang (20px)", value: "md" },
            { label: "Besar (28px)", value: "lg" },
          ],
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
        rounded: {
          type: "select",
          label: "Sudut Membulat",
          options: [
            { label: "Sedang (lg)", value: "lg" },
            { label: "Besar (xl)", value: "xl" },
            { label: "Ekstra Besar (2xl)", value: "2xl" },
          ],
        },
        content: { type: "slot", label: "Konten Kartu" },
      },
      defaultProps: {
        style: "bordered",
        padding: "md",
        gap: "md",
        align: "left",
        rounded: "2xl",
        content: [],
      },
      render: ({ style, padding, gap, align, rounded, content: Content }) => {
        const styleCls =
          style === "shadow"
            ? "border border-zinc-100 bg-white shadow-lg"
            : style === "glass"
              ? "border border-white/20 bg-white/10 shadow-lg backdrop-blur-md"
              : "border border-zinc-200 bg-white";
        const padCls =
          padding === "sm" ? "p-4" : padding === "lg" ? "p-8" : "p-6";
        const gapCls =
          gap === "none"
            ? "gap-0"
            : gap === "sm"
              ? "gap-3"
              : gap === "lg"
                ? "gap-7"
                : "gap-5";
        const alignCls =
          align === "center"
            ? "items-stretch text-center"
            : align === "right"
              ? "items-stretch text-right"
              : "items-stretch text-left";
        const roundCls =
          rounded === "lg"
            ? "rounded-lg"
            : rounded === "xl"
              ? "rounded-xl"
              : "rounded-2xl";

        return (
          <div className={`w-full ${styleCls} ${padCls} ${roundCls}`}>
            <Content className={`flex w-full flex-col ${gapCls} ${alignCls}`} />
          </div>
        );
      },
    },

    Overlay: {
      label: "Overlay",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        overlayStyle: {
          type: "select",
          label: "Gaya Overlay",
          options: [
            { label: "Warna Solid", value: "solid" },
            { label: "Gradasi dari Bawah", value: "gradient-bottom" },
            { label: "Gradasi dari Atas", value: "gradient-top" },
          ],
        },
        overlayColor: {
          type: "custom",
          label: "Warna Overlay",
          render: ({ value, onChange }) => {
            const safeVal = /^#[0-9a-fA-F]{6}$/.test(value ?? "")
              ? (value as string)
              : "#0f172a";
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#18181b" }}>
                  Warna Overlay
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="color"
                    value={safeVal}
                    onChange={(e) => onChange(e.target.value)}
                    style={{
                      width: 38,
                      height: 32,
                      padding: 2,
                      borderRadius: 6,
                      border: "1px solid #d4d4d8",
                      background: "#fff",
                      cursor: "pointer",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      fontFamily: "monospace",
                      color: "#3f3f46",
                    }}
                  >
                    {safeVal}
                  </span>
                </div>
              </div>
            );
          },
        },
        overlayOpacity: {
          type: "select",
          label: "Opasitas Overlay",
          options: [
            { label: "0% (Tanpa overlay)", value: 0 },
            { label: "20%", value: 20 },
            { label: "30%", value: 30 },
            { label: "40%", value: 40 },
            { label: "50%", value: 50 },
            { label: "60%", value: 60 },
            { label: "75%", value: 75 },
            { label: "85%", value: 85 },
          ],
        },
        contentAlign: {
          type: "object",
          label: "Posisi Konten Overlay",
          objectFields: {
            vertical: {
              type: "select",
              label: "Vertikal",
              options: [
                { label: "Atas (Start)", value: "start" },
                { label: "Tengah (Center)", value: "center" },
                { label: "Bawah (End)", value: "end" },
              ],
            },
            horizontal: {
              type: "select",
              label: "Horizontal",
              options: [
                { label: "Penuh (Stretch)", value: "stretch" },
                { label: "Kiri (Start)", value: "left" },
                { label: "Tengah (Center)", value: "center" },
                { label: "Kanan (End)", value: "right" },
              ],
            },
          },
        },
        padding: {
          type: "select",
          label: "Padding Konten",
          options: [
            { label: "Tanpa Padding", value: "none" },
            { label: "Kecil (16px)", value: "sm" },
            { label: "Sedang (24px)", value: "md" },
            { label: "Besar (32–48px)", value: "lg" },
          ],
        },
        gap: {
          type: "select",
          label: "Jarak Antar Konten (Gap)",
          options: [
            { label: "Tanpa Gap", value: "none" },
            { label: "Kecil (12px)", value: "sm" },
            { label: "Sedang (20px)", value: "md" },
            { label: "Besar (28px)", value: "lg" },
          ],
        },
        rounded: {
          type: "select",
          label: "Sudut Membulat",
          options: [
            { label: "Tanpa", value: "none" },
            { label: "Sedang (lg)", value: "lg" },
            { label: "Besar (xl)", value: "xl" },
            { label: "Ekstra Besar (2xl)", value: "2xl" },
          ],
        },
        // Urutan terbalik sengaja karena defaultSlots() di @puckeditor/core mem-prepend setiap slot
        overlayContent: { type: "slot", label: "Konten Overlay (Di Atas)" },
        backgroundContent: { type: "slot", label: "Gambar / Latar (Di Bawah)" },
      },
      defaultProps: {
        overlayStyle: "solid",
        overlayColor: "#0f172a",
        overlayOpacity: 50,
        contentAlign: { vertical: "center", horizontal: "center" },
        padding: "md",
        gap: "md",
        rounded: "2xl",
        backgroundContent: [],
        overlayContent: [],
      },
      render: ({
        overlayStyle = "solid",
        overlayColor = "#0f172a",
        overlayOpacity = 50,
        contentAlign,
        padding = "md",
        gap = "md",
        rounded = "2xl",
        backgroundContent: BackgroundContent,
        overlayContent: OverlayContent,
        puck,
      }) => {
        const safeHex = /^#[0-9a-fA-F]{6}$/.test(overlayColor ?? "")
          ? overlayColor
          : "#0f172a";
        const r = parseInt(safeHex.slice(1, 3), 16);
        const g = parseInt(safeHex.slice(3, 5), 16);
        const b = parseInt(safeHex.slice(5, 7), 16);
        const alpha = Math.min(95, Math.max(0, Number(overlayOpacity) || 0)) / 100;

        const overlayBgStyle: React.CSSProperties =
          overlayStyle === "gradient-bottom"
            ? {
                backgroundImage: `linear-gradient(to top, rgba(${r}, ${g}, ${b}, ${alpha}) 0%, rgba(${r}, ${g}, ${b}, 0) 100%)`,
              }
            : overlayStyle === "gradient-top"
              ? {
                  backgroundImage: `linear-gradient(to bottom, rgba(${r}, ${g}, ${b}, ${alpha}) 0%, rgba(${r}, ${g}, ${b}, 0) 100%)`,
                }
              : {
                  backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})`,
                };

        const vertCls =
          contentAlign?.vertical === "start"
            ? "justify-start"
            : contentAlign?.vertical === "end"
              ? "justify-end"
              : "justify-center";
        const horizCls =
          contentAlign?.horizontal === "left"
            ? "items-start text-left"
            : contentAlign?.horizontal === "right"
              ? "items-end text-right"
              : contentAlign?.horizontal === "stretch"
                ? "items-stretch"
                : "items-center text-center";
        const padCls =
          padding === "none"
            ? "p-0"
            : padding === "sm"
              ? "p-4"
              : padding === "lg"
                ? "p-8 lg:p-12"
                : "p-6";
        const gapCls =
          gap === "none"
            ? "gap-0"
            : gap === "sm"
              ? "gap-3"
              : gap === "lg"
                ? "gap-7"
                : "gap-5";
        const roundCls =
          rounded === "none"
            ? "rounded-none"
            : rounded === "lg"
              ? "rounded-lg"
              : rounded === "xl"
                ? "rounded-xl"
                : "rounded-2xl";

        return (
          <div
            className={`relative w-full overflow-hidden ${roundCls} ${
              puck?.isEditing ? "min-h-[220px]" : ""
            }`}
          >
            {/* Lapisan Gambar / Latar */}
            <div className="relative z-0 w-full">
              <BackgroundContent className="w-full" />
            </div>

            {/* Lapisan Warna / Gradasi Overlay */}
            {alpha > 0 && (
              <div
                aria-hidden="true"
                style={overlayBgStyle}
                className="pointer-events-none absolute inset-0 z-10"
              />
            )}

            {/* Lapisan Konten di Atas Gambar */}
            <div
              className={`absolute inset-0 z-20 flex flex-col ${vertCls} ${padCls} ${
                puck?.isEditing ? "" : "pointer-events-none"
              }`}
            >
              <OverlayContent
                className={`pointer-events-auto flex h-full min-h-full w-full flex-1 flex-col ${vertCls} ${horizCls} ${gapCls}`}
              />
            </div>
          </div>
        );
      },
    },

    Icon: {
      label: "Ikon (Lucide)",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        name: {
          type: "select",
          label: "Pilih Ikon",
          options: LUCIDE_ICON_OPTIONS,
        },
        size: {
          type: "radio",
          label: "Ukuran",
          options: [
            { label: "Kecil", value: "sm" },
            { label: "Sedang", value: "md" },
            { label: "Besar", value: "lg" },
          ],
        },
        style: {
          type: "select",
          label: "Gaya Wadah",
          options: [
            { label: "Polos (Tanpa Wadah)", value: "plain" },
            { label: "Kotak Biru Lembut", value: "box-blue" },
            { label: "Kotak Glass (Latar Gelap)", value: "box-glass" },
            { label: "Lingkaran Biru Solid", value: "circle-blue" },
          ],
        },
        color: {
          type: "select",
          label: "Warna Ikon (untuk gaya Polos)",
          options: [
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Terang (Sky)", value: "sky" },
            { label: "Gelap (Slate 900)", value: "dark" },
            { label: "Putih", value: "white" },
          ],
        },
        align: {
          type: "radio",
          label: "Perataan",
          options: [
            { label: "Kiri", value: "left" },
            { label: "Tengah", value: "center" },
            { label: "Kanan", value: "right" },
          ],
        },
      },
      defaultProps: {
        name: "ShieldCheck",
        size: "md",
        style: "box-blue",
        color: "brand",
        align: "center",
      },
      render: ({ name, size, style, color, align }) => {
        const IconComponent = LUCIDE_ICON_MAP[name] ?? ShieldCheck;
        const iconSize = size === "sm" ? 22 : size === "lg" ? 40 : 30;
        const boxSizeCls =
          size === "sm" ? "size-12" : size === "lg" ? "size-20" : "size-16";

        if (style === "plain") {
          const colorCls =
            color === "sky"
              ? "text-sky-400"
              : color === "dark"
                ? "text-slate-900"
                : color === "white"
                  ? "text-white"
                  : "text-[#145daa]";

          return (
            <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
              <IconComponent
                size={iconSize}
                strokeWidth={1.75}
                className={colorCls}
                aria-hidden="true"
              />
            </div>
          );
        }

        const wrapperCls =
          style === "box-glass"
            ? "rounded-2xl border border-white/10 bg-white/10 text-sky-300 backdrop-blur-sm"
            : style === "circle-blue"
              ? "rounded-full bg-[#145daa] text-white shadow-sm"
              : "rounded-2xl border border-[#145daa]/15 bg-[#145daa]/10 text-[#145daa]";

        return (
          <div className={`flex w-full ${ALIGN_FLEX[align]}`}>
            <div
              className={`flex shrink-0 items-center justify-center ${boxSizeCls} ${wrapperCls}`}
            >
              <IconComponent
                size={iconSize}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>
          </div>
        );
      },
    },

    Carousel: {
      label: "Carousel",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        variant: {
          type: "select",
          label: "Tipe Kartu",
          options: [
            { label: "Image (Foto Polos)", value: "image" },
            { label: "Logo (Kartu Putih)", value: "logo" },
            { label: "Glass (Kaca Transparan)", value: "glass" },
          ],
        },
        size: {
          type: "select",
          label: "Ukuran Kartu",
          options: [
            { label: "XXS (Sangat kecil (logo))", value: "xxs" },
            { label: "XS (Ekstra kecil (logo))", value: "xs" },
            { label: "SM (Kecil)", value: "sm" },
            { label: "MD (Sedang)", value: "md" },
            { label: "LG (Besar)", value: "lg" },
          ],
        },
        duration: {
          type: "number",
          label: "Kecepatan / Durasi Putaran (detik)",
          placeholder: "30",
        },
        showCaption: {
          type: "radio",
          label: "Tampilkan Caption di Kartu",
          options: [
            { label: "Ya", value: "yes" },
            { label: "Tidak", value: "no" },
          ],
        },
        items: {
          type: "array",
          label: "Daftar Gambar",
          getItemSummary: (item) => item.caption || item.title || "Gambar",
          defaultItemProps: {
            src: "",
            caption: "",
            title: "",
            description: "",
          },
          arrayFields: {
            src: {
              type: "custom",
              label: "Gambar",
              render: ({ value, onChange }) => (
                <ImageUploadField
                  label="Gambar"
                  value={value ?? ""}
                  onChange={onChange}
                />
              ),
            },
            caption: {
              type: "text",
              label: "Caption / Alt Text",
              placeholder: "Keterangan di bawah gambar",
            },
            title: {
              type: "text",
              label: "Judul Modal (opsional)",
            },
            description: {
              type: "textarea",
              label: "Deskripsi Modal (opsional)",
            },
          },
        },
      },
      defaultProps: {
        variant: "image",
        size: "md",
        duration: 30,
        showCaption: "no",
        items: [],
      },
      render: ({ variant, size, duration, showCaption, items }) => {
        const list = Array.isArray(items) ? items : [];
        const validImages = list
          .filter((item) => item.src && isSafeImageSrc(item.src))
          .map((item) => ({
            src: item.src,
            alt: item.caption || undefined,
            title: item.title || undefined,
            description: item.description || undefined,
          }));

        if (validImages.length === 0) {
          return (
            <div className="flex min-h-[160px] w-full items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-100 text-xs text-zinc-500">
              Tambahkan minimal satu gambar di panel kanan
            </div>
          );
        }

        const clampedDuration = Math.min(180, Math.max(5, Number(duration) || 30));

        return (
          <ImageCarousel
            images={[...validImages, ...validImages]}
            variant={variant}
            size={size}
            duration={clampedDuration}
            subtitle={showCaption === "yes"}
          />
        );
      },
    },

    WallOfTrust: {
      label: "Wall of Trust",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        background: {
          type: "select",
          label: "Latar Belakang",
          options: [
            { label: "Putih", value: "white" },
            { label: "Abu-abu Bertitik (Zinc Dotted)", value: "zinc-dotted" },
            { label: "Gelap (Slate 800)", value: "slate-800" },
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Gelap (#002d63)", value: "brand-dark" },
          ],
        },
        title: {
          type: "text",
          label: "Judul Section",
          placeholder: "Trusted by",
        },
        highlightedWord: {
          type: "text",
          label: "Kata Sorotan (opsional)",
          placeholder: "Industry Leaders",
        },
        titleFontSizeMode: {
          type: "radio",
          label: "Ukuran Font Judul",
          options: [
            { label: "Otomatis", value: "auto" },
            { label: "Custom (px)", value: "custom" },
          ],
        },
        titleFontSizeMobile: {
          type: "number",
          label: "Ukuran Font Judul Mobile (px)",
          placeholder: "28",
        },
        titleFontSizeDesktop: {
          type: "number",
          label: "Ukuran Font Judul Desktop / lg (px)",
          placeholder: "40",
        },
        subtitle: {
          type: "textarea",
          label: "Deskripsi Singkat (opsional)",
          placeholder: "Merek, mitra, dan pelanggan yang mempercayai layanan kami.",
        },
        enableCategoryTabs: {
          type: "radio",
          label: "Aktifkan Filter Kategori",
          options: [
            { label: "Ya", value: true },
            { label: "Tidak", value: false },
          ],
        },
        logoColorMode: {
          type: "radio",
          label: "Warna Logo",
          options: [
            { label: "Hitam Putih (Berwarna saat Hover)", value: "hover" },
            { label: "Selalu Berwarna", value: "always" },
          ],
        },
        logos: {
          type: "array",
          label: "Daftar Logo",
          getItemSummary: (item) => {
            const labelMap: Record<WallOfTrustCategory, string> = {
              brand: "Brand",
              partner: "Partner",
              customer: "Customer",
            };
            const cat = labelMap[item.category] ?? "";
            return item.name ? `${item.name}${cat ? ` (${cat})` : ""}` : "Logo";
          },
          defaultItemProps: {
            name: "Nama Brand / Partner",
            imageUrl: "",
            category: "partner",
            padding: "md",
            url: "",
          },
          arrayFields: {
            name: {
              type: "text",
              label: "Nama (Alt Text)",
            },
            imageUrl: {
              type: "custom",
              label: "Logo",
              render: ({ value, onChange }) => (
                <ImageUploadField
                  label="Logo"
                  value={value ?? ""}
                  onChange={onChange}
                />
              ),
            },
            category: {
              type: "select",
              label: "Kategori",
              options: [
                { label: "Our Brand", value: "brand" },
                { label: "Our Partner", value: "partner" },
                { label: "Our Customer", value: "customer" },
              ],
            },
            padding: {
              type: "select",
              label: "Padding Logo",
              options: [
                { label: "Tanpa Padding (Terbesar)", value: "none" },
                { label: "Sangat Kecil (XS)", value: "xs" },
                { label: "Kecil (SM)", value: "sm" },
                { label: "Sedang (MD - Default)", value: "md" },
                { label: "Besar (LG - Terkecil)", value: "lg" },
              ],
            },
            url: {
              type: "custom",
              label: "URL Tautan (opsional)",
              render: ({ value, onChange }) => (
                <HrefField
                  label="URL Tautan (opsional)"
                  value={value ?? ""}
                  onChange={onChange}
                  placeholder="https://... atau /about-us"
                />
              ),
            },
          },
        },
      },
      resolveFields: (data, { fields }) => {
        if (data.props.titleFontSizeMode !== "custom") {
          const next = { ...fields };
          delete next.titleFontSizeMobile;
          delete next.titleFontSizeDesktop;
          return next;
        }
        return fields;
      },
      defaultProps: {
        background: "white",
        title: "Trusted by",
        highlightedWord: "Industry Leaders",
        titleFontSizeMode: "auto",
        titleFontSizeMobile: 28,
        titleFontSizeDesktop: 40,
        subtitle:
          "Dipercaya oleh berbagai merek global, mitra strategis, dan pelanggan di seluruh Asia Tenggara.",
        enableCategoryTabs: true,
        logoColorMode: "hover",
        logos: [],
      },
      render: ({
        background,
        title,
        highlightedWord,
        titleFontSizeMode,
        titleFontSizeMobile,
        titleFontSizeDesktop,
        subtitle,
        enableCategoryTabs,
        logoColorMode,
        logos,
        puck,
      }) => (
        <WallOfTrustBlock
          background={background}
          title={title}
          highlightedWord={highlightedWord}
          titleFontSizeMode={titleFontSizeMode}
          titleFontSizeMobile={titleFontSizeMobile}
          titleFontSizeDesktop={titleFontSizeDesktop}
          subtitle={subtitle}
          enableCategoryTabs={enableCategoryTabs}
          logoColorMode={logoColorMode}
          logos={logos}
          isEditing={Boolean(puck?.isEditing)}
        />
      ),
    },

    Footer: {
      label: "Footer",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        background: {
          type: "select",
          label: "Latar Belakang",
          options: [
            { label: "Gelap (Slate 800)", value: "slate-800" },
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Gelap (#002d63)", value: "brand-dark" },
            { label: "Putih", value: "white" },
            { label: "Abu-abu Bertitik (Zinc Dotted)", value: "zinc-dotted" },
          ],
        },
        logoSrc: {
          type: "custom",
          label: "Logo (opsional)",
          render: ({ value, onChange }) => (
            <ImageUploadField
              label="Logo (opsional)"
              value={value ?? ""}
              onChange={onChange}
            />
          ),
        },
        brandName: {
          type: "text",
          label: "Nama Brand (jika tanpa logo)",
          placeholder: "My Company",
        },
        address: {
          type: "textarea",
          label: "Alamat",
        },
        phone: {
          type: "text",
          label: "Nomor Telepon",
        },
        showMap: {
          type: "radio",
          label: "Tampilkan Peta",
          options: [
            { label: "Ya", value: true },
            { label: "Tidak", value: false },
          ],
        },
        mapUrl: {
          type: "text",
          label: "URL Embed Google Maps",
        },
      },
      resolveFields: (data, { fields }) => {
        if (data.props.showMap === false) {
          const next = { ...fields };
          delete next.mapUrl;
          return next;
        }
        return fields;
      },
      defaultProps: {
        background: "slate-800",
        logoSrc: "",
        brandName: "My Company",
        address: "Jl. Contoh No. 123\nJakarta, Indonesia",
        phone: "(021) 000 0000",
        showMap: false,
        mapUrl: "",
      },
      render: ({
        background = "slate-800",
        logoSrc,
        brandName = "My Company",
        address,
        phone,
        showMap = false,
        mapUrl,
        puck,
      }) => {
        const isDark =
          background === "slate-800" ||
          background === "brand" ||
          background === "brand-dark";
        const bgCls =
          background === "white"
            ? "bg-white text-slate-900"
            : background === "zinc-dotted"
              ? "bg-zinc-100 text-slate-900"
              : background === "brand"
                ? "bg-[#145daa] text-white"
                : background === "brand-dark"
                  ? "bg-[#002d63] text-white"
                  : "bg-slate-800 text-white";

        const textCls = isDark ? "text-white" : "text-slate-800";
        const mutedCls = isDark ? "text-white/70" : "text-slate-500";
        const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";

        const metaNav = (puck?.metadata as { navItems?: PublicNavItem[] } | undefined)
          ?.navItems;
        const navItems = Array.isArray(metaNav) ? metaNav : DEFAULT_NAV_ITEMS;

        const safeMapUrl =
          typeof mapUrl === "string" &&
          mapUrl.startsWith("https://www.google.com/maps/embed")
            ? mapUrl
            : null;

        const renderFooterLink = (
          key: string | number,
          label: string,
          href: string,
          openInNewTab: boolean,
          compact = false,
        ) => {
          const external = href.startsWith("http://") || href.startsWith("https://");
          const newTab = external || openInNewTab;
          const cls = `flex w-fit items-center gap-2 transition-opacity hover:opacity-60 ${
            compact ? "text-sm font-medium" : "font-bold uppercase"
          } ${textCls}`;

          if (!isSafePageHref(href)) {
            return (
              <span key={key} className={cls}>
                <ChevronRight size={compact ? 14 : 16} className="shrink-0" />
                {label}
              </span>
            );
          }

          if (external) {
            return (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
              >
                <ChevronRight size={compact ? 14 : 16} className="shrink-0" />
                {label}
              </a>
            );
          }

          return (
            <Link
              key={key}
              href={href}
              target={newTab ? "_blank" : undefined}
              rel={newTab ? "noopener noreferrer" : undefined}
              className={cls}
            >
              <ChevronRight size={compact ? 14 : 16} className="shrink-0" />
              {label}
            </Link>
          );
        };

        return (
          <footer
            className={`relative flex w-full justify-center py-10 lg:py-16 ${bgCls}`}
          >
            {background === "zinc-dotted" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:22px_22px] opacity-15"
              />
            )}
            <div className="relative z-10 mx-auto flex w-full max-w-[96rem] flex-col gap-10 px-4 sm:px-6 lg:flex-row lg:gap-8 lg:px-0">
              {/* Alamat */}
              <div className={`flex flex-col gap-4 ${showMap && safeMapUrl ? "lg:w-1/3" : "lg:w-1/2"}`}>
                {logoSrc && isSafeImageSrc(logoSrc) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoSrc}
                    alt={brandName || "Logo"}
                    className={`w-[56px] object-contain sm:w-[72px] ${isDark ? "brightness-0 invert" : ""}`}
                  />
                ) : (
                  <span className={`font-poppins text-lg font-[700] ${textCls}`}>
                    {brandName || "My Company"}
                  </span>
                )}
                {address && (
                  <address
                    className={`whitespace-pre-line font-poppins text-sm not-italic leading-relaxed ${textCls}`}
                  >
                    {address}
                  </address>
                )}
                {phone && telHref && (
                  <a
                    href={telHref}
                    className={`w-fit font-poppins text-sm hover:opacity-70 ${textCls}`}
                  >
                    {phone}
                  </a>
                )}
              </div>

              {/* Link (sinkron dengan navbar) */}
              <nav
                className={`flex flex-col gap-4 font-poppins ${textCls} ${
                  showMap && safeMapUrl ? "lg:w-1/3" : "lg:w-1/2"
                }`}
              >
                {navItems.map((item) => {
                  if (item.type === "link") {
                    return renderFooterLink(
                      item.id,
                      item.label,
                      item.href,
                      item.openInNewTab,
                    );
                  }

                  return (
                    <div key={item.id} className="flex flex-col gap-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
                        {item.label}
                      </span>
                      <div className="flex flex-col gap-2 pl-2">
                        {item.children.map((child) =>
                          renderFooterLink(
                            child.id,
                            child.label,
                            child.href,
                            child.openInNewTab,
                            true,
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </nav>

              {/* Peta */}
              {showMap && safeMapUrl && (
                <div className="lg:w-1/3">
                  <div className="h-[250px] w-full overflow-hidden rounded-lg border border-zinc-300 sm:h-[300px] lg:h-full lg:min-h-[250px]">
                    <iframe
                      src={safeMapUrl}
                      className="h-full w-full border-0"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      title="Lokasi Sitcomasia Group"
                      suppressHydrationWarning
                    />
                  </div>
                </div>
              )}
            </div>
          </footer>
        );
      },
    },

    Spacer: {
      label: "Spasi",
      fields: {
        outlineName: OUTLINE_NAME_FIELD,
        size: {
          type: "select",
          label: "Tinggi Spasi",
          options: [
            { label: "Kecil (16px)", value: "sm" },
            { label: "Sedang (32px)", value: "md" },
            { label: "Besar (56px)", value: "lg" },
            { label: "Ekstra Besar (80px)", value: "xl" },
          ],
        },
        background: {
          type: "select",
          label: "Latar Belakang",
          options: [
            { label: "Transparan", value: "transparent" },
            { label: "Putih", value: "white" },
            { label: "Abu-abu Bertitik (Zinc Dotted)", value: "zinc-dotted" },
            { label: "Gelap (Slate 800)", value: "slate-800" },
          ],
        },
        visibility: {
          type: "object",
          label: "Tampilkan di Layar",
          objectFields: {
            mobile: {
              type: "radio",
              label: "Mobile / sm (< 768px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
            tablet: {
              type: "radio",
              label: "Tablet / md (768–1023px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
            desktop: {
              type: "radio",
              label: "Desktop / lg (≥ 1024px)",
              options: [
                { label: "Tampil", value: "show" },
                { label: "Sembunyikan", value: "hide" },
              ],
            },
          },
        },
      },
      defaultProps: {
        size: "md",
        background: "transparent",
        visibility: {
          mobile: "show",
          tablet: "show",
          desktop: "show",
        },
      },
      render: ({ size, background = "transparent", visibility, puck }) => {
        const heightCls =
          size === "sm"
            ? "h-4"
            : size === "lg"
              ? "h-14"
              : size === "xl"
                ? "h-20"
                : "h-8";
        const bgCls =
          background === "white"
            ? "bg-white"
            : background === "zinc-dotted"
              ? "bg-zinc-100"
              : background === "slate-800"
                ? "bg-slate-800"
                : "";

        const hideMobile = visibility?.mobile === "hide";
        const hideTablet = visibility?.tablet === "hide";
        const hideDesktop = visibility?.desktop === "hide";
        const hiddenLabels = [
          hideMobile ? "sm" : null,
          hideTablet ? "md" : null,
          hideDesktop ? "lg" : null,
        ].filter(Boolean);

        const visibilityCls = puck?.isEditing
          ? [
              hideMobile ? "opacity-35" : "opacity-100",
              hideTablet ? "md:opacity-35" : "md:opacity-100",
              hideDesktop ? "lg:opacity-35" : "lg:opacity-100",
            ].join(" ")
          : hiddenLabels.length > 0
            ? [
                hideMobile ? "hidden" : "block",
                hideTablet ? "md:hidden" : "md:block",
                hideDesktop ? "lg:hidden" : "lg:block",
              ].join(" ")
            : "";

        return (
          <div
            aria-hidden="true"
            className={`relative w-full ${heightCls} ${bgCls} ${visibilityCls}`}
          >
            {background === "zinc-dotted" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:22px_22px] opacity-15"
              />
            )}
            {puck?.isEditing && hiddenLabels.length > 0 && (
              <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-amber-800 shadow-xs">
                Tersembunyi di: {hiddenLabels.join(", ")}
              </div>
            )}
          </div>
        );
      },
    },
  },
};
