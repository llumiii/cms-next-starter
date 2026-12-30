import { ChevronRight } from "lucide-react";
import Link from "next/link";

const FOOTER_LINKS = [
    { label: "About Us", href: "/about-us" },
    { label: "Core Competencies", href: "/core-competencies" },
    { label: "Career", href: "/career" },
    { label: "Social Responsibility", href: "/social-responsibility" },
    { label: "Teknisi Muda", href: "https://teknisimuda.com" },
];

export default function Footer() {
    return (
        <footer className="flex w-full justify-center bg-slate-800 px-4 py-10 sm:px-6 lg:px-0 lg:py-16">
            <div className="flex w-full flex-col gap-10 lg:w-[70%] lg:flex-row lg:gap-8">
                {/* Alamat */}
                <div className="flex flex-col gap-4 lg:w-1/3">
                    <img
                        src="/media/logo/sitcomicon-sq.png"
                        alt="SITCOMASIA"
                        className="w-[56px] brightness-0 invert sm:w-[72px]"
                    />
                    <address className="font-poppins text-sm not-italic leading-relaxed text-white">
                        Komplek Perkantoran Duta Merlin
                        <br />Blok C No. 6-7
                        <br />Jl. Gajah Mada No.3-5 , RT.2/RW.8,
                        <br />Petojo Utara, Kecamatan Gambir
                        <br />Kota Jakarta Pusat, DKI Jakarta
                        <br />10130
                    </address>
                    <a
                        href="tel:+62216347726"
                        className="w-fit font-poppins text-sm text-white hover:opacity-70"
                    >
                        (021) 634 7726
                    </a>
                </div>

                {/* Link */}
                <nav className="flex flex-col gap-4 text-white lg:w-1/3">
                    {FOOTER_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="flex w-fit items-center gap-2 font-bold hover:opacity-50"
                        >
                            <ChevronRight size={16} /> {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Peta */}
                <div className="lg:w-1/3">
                    <div className="h-[250px] w-full overflow-hidden rounded-lg border border-zinc-300 sm:h-[300px] lg:h-full lg:min-h-[250px]">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4777.638388235056!2d106.81645507578833!3d-6.166750660436477!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f606e1f96257%3A0x2f1ce2e7f4270fb3!2sSitcomasia%20Group!5e1!3m2!1sen!2sid!4v1793180041599!5m2!1sen!2sid"
                            className="h-full w-full border-0"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            title="Lokasi Sitcomasia Group"
                            suppressHydrationWarning
                        />
                    </div>
                </div>
            </div>
        </footer>
    );
}