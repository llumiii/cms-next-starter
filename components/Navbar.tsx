"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import type { PublicNavDropdownItem, PublicNavItem } from "@/lib/navigation/defaults";

export type NavbarBackground = "white" | "slate-800" | "brand" | "brand-dark";

export type NavbarProps = {
  items: PublicNavItem[];
  brandName?: string;
  brandSubtitle?: string;
  logoSrc?: string;
  background?: NavbarBackground;
  transparentOnHome?: boolean;
};

const itemClass = "font-poppins font-[500] uppercase cursor-pointer transition-colors";

function isExternalHref(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

function isSafeSrc(src?: string) {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  if (src.startsWith("https://")) return true;
  return false;
}

function NavLink({
  href,
  openInNewTab,
  className,
  onClick,
  children,
}: {
  href: string;
  openInNewTab: boolean;
  className: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const external = isExternalHref(href);
  const newTab = external || openInNewTab;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      onClick={onClick}
      className={className}
    >
      {children}
    </Link>
  );
}

function Brand({
  isLightText,
  brandName,
  brandSubtitle,
  logoSrc,
}: {
  isLightText: boolean;
  brandName: string;
  brandSubtitle?: string;
  logoSrc?: string;
}) {
  const safeLogo = isSafeSrc(logoSrc) ? logoSrc : null;
  const initial = (brandName || "C").trim().charAt(0).toUpperCase() || "C";

  return (
    <Link href="/" className="flex h-full w-fit items-center gap-3 sm:gap-4">
      {safeLogo ? (
        <div className="size-[36px] shrink-0 sm:size-[42px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeLogo}
            alt={brandName}
            className={`size-full object-contain ${isLightText ? "brightness-0 invert" : ""}`}
          />
        </div>
      ) : (
        <div
          className={`flex size-[36px] shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
            isLightText ? "bg-white text-[#145daa]" : "bg-[#145daa] text-white"
          }`}
        >
          {initial}
        </div>
      )}
      <div className="hidden w-fit flex-col sm:flex">
        <span
          className={`font-poppins text-lg font-[600] leading-tight sm:text-xl ${
            isLightText ? "text-white" : "text-[#145daa]"
          }`}
        >
          {brandName}
        </span>
        {brandSubtitle && (
          <span
            className={`font-poppins text-[10px] font-[500] sm:text-xs ${
              isLightText ? "text-white/80" : "text-slate-600"
            }`}
          >
            {brandSubtitle}
          </span>
        )}
      </div>
    </Link>
  );
}

function NavDropdown({
  item,
  isLightText,
}: {
  item: PublicNavDropdownItem;
  isLightText: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative flex h-full items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(true)}
        className={`${itemClass} flex items-center gap-1 text-sm ${
          isLightText
            ? open ? "text-white/60" : "text-white"
            : open ? "text-[#145daa]" : "text-slate-800"
        }`}
      >
        {item.label}
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`absolute left-0 top-full min-w-[220px] pt-2 transition-all duration-200 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-1 opacity-0"
        }`}
      >
        <ul className="overflow-hidden rounded-md border border-zinc-300 bg-white py-1 shadow-lg">
          {item.children.map((child) => (
            <li key={child.id}>
              <NavLink
                href={child.href}
                openInNewTab={child.openInNewTab}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 font-poppins text-sm font-[500] text-slate-800 transition-colors hover:bg-zinc-100 hover:text-[#145daa]"
              >
                {child.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({
  items,
  brandName,
  brandSubtitle,
  open,
  onClose,
}: {
  items: PublicNavItem[];
  brandName: string;
  brandSubtitle?: string;
  open: boolean;
  onClose: () => void;
}) {
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  return (
    <div
      className={`fixed inset-0 z-[60] transition-[visibility] duration-300 lg:hidden ${
        open ? "visible" : "invisible"
      }`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        className={`absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-white shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-zinc-300 px-4">
          <div className="flex w-fit flex-col">
            <span className="font-poppins text-lg font-[600] leading-tight text-[#145daa]">
              {brandName}
            </span>
            {brandSubtitle && (
              <span className="font-poppins text-[10px] font-[500] text-slate-600">
                {brandSubtitle}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex size-10 items-center justify-center rounded-md text-slate-800 transition-colors hover:bg-zinc-100 hover:text-[#145daa]"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          <ul className="flex flex-col">
            {items.map((item) => {
              if (item.type === "link") {
                return (
                  <li key={item.id} className="border-b border-zinc-100">
                    <NavLink
                      href={item.href}
                      openInNewTab={item.openInNewTab}
                      onClick={onClose}
                      className={`${itemClass} block px-4 py-4 text-sm text-slate-800`}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                );
              }

              const isOpen = openDropdown === item.id;

              return (
                <li key={item.id} className="border-b border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className={`${itemClass} flex w-full items-center justify-between px-4 py-4 text-sm ${
                      isOpen ? "text-[#145daa]" : "text-slate-800"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      size={18}
                      className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <ul className="overflow-hidden bg-zinc-50">
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <NavLink
                            href={child.href}
                            openInNewTab={child.openInNewTab}
                            onClick={onClose}
                            className="block py-3 pl-8 pr-4 font-poppins text-sm font-[500] text-slate-700 transition-colors hover:text-[#145daa]"
                          >
                            {child.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}

export default function Navbar({
  items,
  brandName = "CMS Starter",
  brandSubtitle = "Visual CMS",
  logoSrc,
  background = "white",
  transparentOnHome = true,
}: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isHomepage = pathname === "/";
  const transparent = transparentOnHome && isHomepage && !scrolled;
  const isDarkBg =
    background === "slate-800" ||
    background === "brand" ||
    background === "brand-dark";
  const isLightText = transparent || isDarkBg;

  const headerBgCls = transparent
    ? "border-transparent bg-transparent"
    : background === "slate-800"
      ? "border-slate-700 bg-slate-800 shadow-sm"
      : background === "brand"
        ? "border-[#145daa] bg-[#145daa] shadow-sm"
        : background === "brand-dark"
          ? "border-[#002d63] bg-[#002d63] shadow-sm"
          : "border-zinc-300 bg-white shadow-sm";

  const close = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);

    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-[var(--admin-bar,0px)] z-50 flex h-[64px] w-full items-center justify-center border-b transition-colors duration-300 ${headerBgCls}`}
      >
        <div className="flex h-full w-full items-center justify-between px-4 sm:px-6 lg:w-[80%] lg:px-0">
          <Brand
            isLightText={isLightText}
            brandName={brandName}
            brandSubtitle={brandSubtitle}
            logoSrc={logoSrc}
          />

          <nav className="hidden h-full flex-1 items-center justify-end gap-6 lg:flex">
            {items.map((item) =>
              item.type === "link" ? (
                <NavLink
                  key={item.id}
                  href={item.href}
                  openInNewTab={item.openInNewTab}
                  className={`${itemClass} text-sm ${
                    isLightText
                      ? "text-white hover:text-white/60"
                      : "text-slate-800 hover:text-[#145daa]"
                  }`}
                >
                  {item.label}
                </NavLink>
              ) : (
                <NavDropdown key={item.id} item={item} isLightText={isLightText} />
              ),
            )}
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`flex size-10 items-center justify-center rounded-md transition-colors hover:bg-zinc-100/20 lg:hidden ${
              isLightText ? "text-white" : "text-slate-800"
            }`}
          >
            <Menu size={26} />
          </button>
        </div>

        <MobileMenu
          items={items}
          brandName={brandName}
          brandSubtitle={brandSubtitle}
          open={open}
          onClose={close}
        />
      </header>

      {!(transparentOnHome && isHomepage) && <div aria-hidden className="h-[64px]" />}
    </>
  );
}
