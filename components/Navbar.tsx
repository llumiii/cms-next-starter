"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import type { PublicNavDropdownItem, PublicNavItem } from "@/lib/navigation/defaults";

const itemClass = "font-poppins font-[500] uppercase cursor-pointer transition-colors";

function isExternalHref(href: string) {
    return href.startsWith("http://") || href.startsWith("https://");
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

/* ---------- Logo (dipakai di navbar) ---------- */
function Brand({ transparent }: { transparent: boolean }) {
    return (
        <Link href="/" className="flex h-full w-fit items-center gap-3 sm:gap-4">
            <div className="size-[32px] shrink-0 sm:size-[36px]">
                <img
                    src="/media/logo/sitcomicon-sq.png"
                    alt="SITCOMASIA"
                    className={`size-full object-contain ${
                        transparent ? "brightness-0 invert" : ""
                    }`}
                />
            </div>
            <div className="hidden w-fit flex-col sm:flex">
                <span
                    className={`font-poppins text-xl font-[600] leading-tight sm:text-2xl ${
                        transparent ? "text-white" : "text-[#145daa]"
                    }`}
                >
                    SITCOMASIA
                </span>
                <span
                    className={`font-poppins text-[10px] font-[500] sm:text-xs ${
                        transparent ? "text-white" : "text-black"
                    }`}
                >
                    INVESTING IN TOMORROW
                </span>
            </div>
        </Link>
    );
}

/* ---------- Dropdown desktop ---------- */
function NavDropdown({
    item,
    transparent,
}: {
    item: PublicNavDropdownItem;
    transparent: boolean;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div
            className="relative flex h-full items-center"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={(e) => {
                // tutup hanya kalau fokus benar-benar keluar dari dropdown ini
                if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
            <button
                type="button"
                aria-expanded={open}
                aria-haspopup="menu"
                onClick={() => setOpen(true)} // untuk layar sentuh (tablet landscape)
                className={`${itemClass} flex items-center gap-1 ${
                    transparent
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

            {/* pt-2 sebagai "jembatan" hover supaya dropdown tidak nutup saat mouse pindah ke menu */}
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

/* ---------- Side menu mobile ---------- */
function MobileMenu({
    items,
    open,
    onClose,
}: {
    items: PublicNavItem[];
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
            {/* Overlay */}
            <div
                onClick={onClose}
                className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
                    open ? "opacity-100" : "opacity-0"
                }`}
            />

            {/* Panel */}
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
                        <span className="font-poppins text-xl font-[600] leading-tight text-[#145daa] sm:text-2xl">
                            SITCOMASIA
                        </span>
                        <span className="font-poppins text-[10px] font-[500] text-black sm:text-xs">
                            INVESTING IN TOMORROW
                        </span>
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
                                            className={`${itemClass} block px-4 py-4 text-slate-800`}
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
                                        className={`${itemClass} flex w-full items-center justify-between px-4 py-4 ${
                                            isOpen ? "text-[#145daa]" : "text-slate-800"
                                        }`}
                                    >
                                        {item.label}
                                        <ChevronDown
                                            size={18}
                                            className={`transition-transform duration-200 ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {/* Animasi buka/tutup tanpa perlu tahu tinggi konten */}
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

/* ---------- Navbar ---------- */
export default function Navbar({ items }: { items: PublicNavItem[] }) {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();

    const isHomepage = pathname === "/";
    // Transparan hanya di homepage dan saat belum di-scroll
    const transparent = isHomepage && !scrolled;

    const close = () => setOpen(false);

    // Kunci scroll body saat menu terbuka
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    // Tutup dengan Escape, dan otomatis tutup kalau layar membesar ke desktop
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

    // Deteksi scroll
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        onScroll(); // cek posisi awal (misal reload di tengah halaman)
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <>
            <header
                className={`fixed top-[var(--admin-bar,0px)] z-50 flex h-[64px] w-full items-center justify-center border-b transition-colors duration-300 ${
                    transparent
                        ? "border-transparent bg-transparent"
                        : "border-zinc-300 bg-white shadow-sm"
                }`}
            >
                <div className="flex h-full w-full items-center justify-between px-4 sm:px-6 lg:w-[80%] lg:px-0">
                    <Brand transparent={transparent} />

                    {/* Desktop nav */}
                    <nav className="hidden h-full flex-1 items-center justify-end gap-6 lg:flex">
                        {items.map((item) =>
                            item.type === "link" ? (
                                <NavLink
                                    key={item.id}
                                    href={item.href}
                                    openInNewTab={item.openInNewTab}
                                    className={`${itemClass} ${
                                        transparent
                                            ? "text-white hover:text-white/60"
                                            : "text-slate-800 hover:text-[#145daa]"
                                    }`}
                                >
                                    {item.label}
                                </NavLink>
                            ) : (
                                <NavDropdown
                                    key={item.id}
                                    item={item}
                                    transparent={transparent}
                                />
                            )
                        )}
                    </nav>

                    {/* Hamburger (mobile) */}
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label="Buka menu"
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        className={`flex size-10 items-center justify-center rounded-md transition-colors hover:bg-zinc-100 hover:text-[#145daa] lg:hidden ${
                            transparent ? "text-white" : "text-slate-800"
                        }`}
                    >
                        <Menu size={26} />
                    </button>
                </div>

                <MobileMenu items={items} open={open} onClose={close} />
            </header>

            {/* Spacer: mengganti ruang navbar fixed, hanya di non-homepage */}
            {!isHomepage && <div aria-hidden className="h-[64px]" />}
        </>
    );
}
