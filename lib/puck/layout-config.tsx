import type { Config } from "@puckeditor/core";
import { ChevronDown, LayoutTemplate } from "lucide-react";
import Navbar, { type NavbarBackground } from "@/components/Navbar";
import type { PublicNavItem } from "@/lib/navigation/defaults";
import { puckConfig, type PuckBlocks } from "./config";
import ImageUploadField from "./ImageUploadField";
import { isSafeImageSrc } from "./validation";

export type LayoutPuckBlocks = {
  Navbar: {
    outlineName?: string;
    brandName?: string;
    brandSubtitle?: string;
    logoSrc?: string;
    background?: NavbarBackground;
    transparentOnHome?: boolean;
  };
  PageContent: {
    outlineName?: string;
  };
} & Pick<
  PuckBlocks,
  | "Footer"
  | "Section"
  | "Columns"
  | "Card"
  | "Overlay"
  | "Heading"
  | "Text"
  | "Image"
  | "Icon"
  | "Button"
  | "Spacer"
>;

export type LayoutPuckMetadata = {
  navItems?: PublicNavItem[];
  pageContent?: React.ReactNode;
};

export const layoutPuckConfig: Config<LayoutPuckBlocks> = {
  categories: {
    template: {
      title: "Struktur Layout",
      components: ["Navbar", "PageContent", "Footer"],
    },
    layout: {
      title: "Layout Tambahan",
      components: ["Section", "Columns", "Card", "Overlay", "Spacer"],
    },
    content: {
      title: "Konten",
      components: ["Heading", "Text", "Image", "Icon", "Button"],
    },
  },
  components: {
    Navbar: {
      label: "Navbar / Header",
      fields: {
        outlineName: {
          type: "text",
          label: "Nama Blok (Outline)",
          placeholder: "Opsional",
        },
        brandName: {
          type: "text",
          label: "Nama Brand",
          placeholder: "CMS Starter",
        },
        brandSubtitle: {
          type: "text",
          label: "Subjudul Brand (opsional)",
          placeholder: "Visual CMS",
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
        background: {
          type: "select",
          label: "Latar Belakang",
          options: [
            { label: "Putih", value: "white" },
            { label: "Gelap (Slate 800)", value: "slate-800" },
            { label: "Biru Brand (#145daa)", value: "brand" },
            { label: "Biru Gelap (#002d63)", value: "brand-dark" },
          ],
        },
        transparentOnHome: {
          type: "radio",
          label: "Transparan di Home (sebelum scroll)",
          options: [
            { label: "Ya", value: true },
            { label: "Tidak", value: false },
          ],
        },
      },
      defaultProps: {
        brandName: "CMS Starter",
        brandSubtitle: "Visual CMS",
        logoSrc: "",
        background: "white",
        transparentOnHome: true,
      },
      render: ({
        brandName = "CMS Starter",
        brandSubtitle = "",
        logoSrc,
        background = "white",
        transparentOnHome = true,
        puck,
      }) => {
        const meta = puck?.metadata as LayoutPuckMetadata | undefined;
        const navItems = Array.isArray(meta?.navItems) ? meta.navItems : [];

        // Di dalam editor, tampilkan preview statis (bukan position: fixed) agar tidak menutupi kanvas
        if (puck?.isEditing) {
          const isDark =
            background === "slate-800" ||
            background === "brand" ||
            background === "brand-dark";
          const bgCls =
            background === "slate-800"
              ? "border-slate-700 bg-slate-800 text-white"
              : background === "brand"
                ? "border-[#145daa] bg-[#145daa] text-white"
                : background === "brand-dark"
                  ? "border-[#002d63] bg-[#002d63] text-white"
                  : "border-zinc-300 bg-white text-slate-800";
          const safeLogo = logoSrc && isSafeImageSrc(logoSrc) ? logoSrc : null;
          const initial = (brandName || "C").trim().charAt(0).toUpperCase() || "C";

          return (
            <header className={`flex h-[64px] w-full items-center justify-center border-b ${bgCls}`}>
              <div className="flex h-full w-full items-center justify-between px-4 sm:px-6 lg:w-[80%] lg:px-0">
                <div className="flex items-center gap-3">
                  {safeLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={safeLogo}
                      alt={brandName}
                      className={`size-[36px] object-contain ${isDark ? "brightness-0 invert" : ""}`}
                    />
                  ) : (
                    <div
                      className={`flex size-[36px] items-center justify-center rounded-lg text-sm font-bold ${
                        isDark ? "bg-white text-[#145daa]" : "bg-[#145daa] text-white"
                      }`}
                    >
                      {initial}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span
                      className={`font-poppins text-lg font-[600] leading-tight ${
                        isDark ? "text-white" : "text-[#145daa]"
                      }`}
                    >
                      {brandName}
                    </span>
                    {brandSubtitle && (
                      <span
                        className={`font-poppins text-[10px] font-[500] ${
                          isDark ? "text-white/80" : "text-slate-600"
                        }`}
                      >
                        {brandSubtitle}
                      </span>
                    )}
                  </div>
                </div>

                <div className="hidden items-center gap-5 lg:flex">
                  {navItems.length === 0 ? (
                    <span className={`font-poppins text-xs opacity-60`}>
                      (Menu navbar diatur di tab Menu Navbar)
                    </span>
                  ) : (
                    navItems.map((item) => (
                      <span
                        key={item.id}
                        className="flex items-center gap-1 font-poppins text-sm font-[500] uppercase"
                      >
                        {item.label}
                        {item.type === "dropdown" && <ChevronDown size={15} />}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </header>
          );
        }

        return (
          <Navbar
            items={navItems}
            brandName={brandName}
            brandSubtitle={brandSubtitle}
            logoSrc={logoSrc}
            background={background}
            transparentOnHome={transparentOnHome}
          />
        );
      },
    },

    PageContent: {
      label: "Konten Halaman (Slot)",
      fields: {
        outlineName: {
          type: "text",
          label: "Nama Blok (Outline)",
          placeholder: "Konten Halaman",
        },
      },
      defaultProps: {
        outlineName: "Konten Halaman",
      },
      render: ({ puck }) => {
        const meta = puck?.metadata as LayoutPuckMetadata | undefined;

        if (puck?.isEditing) {
          return (
            <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-3 border-y-2 border-dashed border-[#145daa]/40 bg-blue-50/40 px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#145daa]">
                <LayoutTemplate size={24} />
              </div>
              <div className="font-poppins text-base font-[700] text-slate-900">
                Konten Halaman
              </div>
              <p className="max-w-md font-poppins text-xs leading-relaxed text-slate-600">
                Semua blok yang Anda susun di menu <strong>Halaman Website</strong> akan otomatis ditampilkan di posisi ini.
              </p>
            </div>
          );
        }

        return <main className="flex flex-1 flex-col">{meta?.pageContent ?? null}</main>;
      },
    },

    Footer: puckConfig.components.Footer,
    Section: puckConfig.components.Section,
    Columns: puckConfig.components.Columns,
    Card: puckConfig.components.Card,
    Overlay: puckConfig.components.Overlay,
    Heading: puckConfig.components.Heading,
    Text: puckConfig.components.Text,
    Image: puckConfig.components.Image,
    Icon: puckConfig.components.Icon,
    Button: puckConfig.components.Button,
    Spacer: puckConfig.components.Spacer,
  },
};
