'use client'
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export type CarouselImage = {
    src: string;
    alt?: string;
    title?: string;
    description?: string;
};

export type CarouselSize = "xxs" | "xs" | "sm" | "md" | "lg";

type ImageCarouselProps = {
    images?: CarouselImage[];
    duration?: number;
    size?: CarouselSize;
    /** image = foto polos, logo = card putih, glass = kaca (untuk bg gelap/berwarna) */
    variant?: CarouselVariant;
    className?: string;
    /** Tampilkan alt text sebagai keterangan di bawah setiap gambar */
    subtitle?: boolean;
};

/**
 * Class per ukuran. Ditulis lengkap (bukan dirakit dari string)
 * supaya Tailwind bisa mendeteksinya saat build.
 */
const SIZE_STYLES: Record<
    CarouselSize,
    { item: string; fit: string; gap: string; hover: string }
> = {
    // Logo brand: kotak lebar kecil, logo utuh (tidak dipotong), ada padding
    xxs: {
        item: "h-14 w-28 sm:h-16 sm:w-32 lg:h-20 lg:w-40",
        fit: "object-contain p-2",
        gap: "pr-3 sm:pr-4",
        hover: "hover:scale-105",
    },
    xs: {
        item: "h-20 w-36 sm:h-24 sm:w-44 lg:h-28 lg:w-52",
        fit: "object-contain p-3",
        gap: "pr-4 sm:pr-5",
        hover: "hover:scale-105",
    },
    sm: {
        item: "h-32 w-56 sm:h-40 sm:w-72 lg:h-48 lg:w-80 border",
        fit: "object-contain p-4",
        gap: "pr-6 sm:pr-8",
        hover: "hover:scale-105",
    },
    // Default (ukuran sebelumnya)
    md: {
        item: "h-64 w-128",
        fit: "object-cover",
        gap: "pr-4",
        hover: "hover:scale-105",
    },
    // Besar
    lg: {
        item: "h-80 w-160 sm:h-96 sm:w-200",
        fit: "object-cover",
        gap: "pr-4",
        hover: "hover:scale-105",
    },
};

export type CarouselVariant = "image" | "logo" | "glass";

const VARIANT_STYLES: Record<CarouselVariant, { card: string; img: string }> = {
    image: {
        card: "rounded-xl",
        img: "rounded-xl transition-transform duration-300",
    },
    logo: {
        card: `rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-50
               shadow-sm transition-all duration-300
               hover:-translate-y-1 hover:border-[#145daa]/30 hover:shadow-lg hover:shadow-[#145daa]/10`,
        img: "object-contain p-4 transition-transform duration-300 group-hover/card:scale-105",
    },
    glass: {
        card: `rounded-2xl border border-white/50 bg-white/70 backdrop-blur-md
               shadow-lg shadow-black/10 ring-1 ring-inset ring-white/30
               transition-all duration-300
               hover:-translate-y-1 hover:bg-white/85`,
        img: "object-contain p-5 transition-transform duration-300 group-hover/card:scale-105",
    },
};

export default function ImageCarousel({
    images = [],
    duration = 30,
    size = "md",
    variant = "image",
    className = "",
    subtitle = false,
}: ImageCarouselProps) {
    const [hovered, setHovered] = useState<boolean>(false);
    const [selected, setSelected] = useState<CarouselImage | null>(null);

    // Hook harus dipanggil SEBELUM early return di bawah
    useEffect(() => {
        if (!selected) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelected(null);
        };
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [selected]);

    if (images.length === 0) return null;

    const paused = hovered || selected !== null;
    const s = SIZE_STYLES[size];
    const v = VARIANT_STYLES[variant];

    // Duplicated so the loop is seamless (animate 0 -> -50%)
    const loop: CarouselImage[] = [...images, ...images];

    return (
        <>
            <div className={`w-full overflow-hidden ${variant === "image" ? "" : "py-4"} ${className}`}>
                <style>{`
                    @keyframes image-carousel-scroll {
                        from { transform: translateX(0); }
                        to   { transform: translateX(-50%); }
                    }
                    @keyframes image-modal-in {
                        from { opacity: 0; transform: scale(0.96); }
                        to   { opacity: 1; transform: scale(1); }
                    }
                `}</style>

                <div
                    className="flex w-max"
                    style={{
                        animationName: "image-carousel-scroll",
                        animationDuration: `${duration}s`,
                        animationTimingFunction: "linear",
                        animationIterationCount: "infinite",
                        animationPlayState: paused ? "paused" : "running",
                    }}
                >
                    {loop.map((img, i) => (
                        <div key={i} className={`shrink-0 ${s.gap}`}>
                            <button
                                type="button"
                                onClick={() => setSelected(img)}
                                onMouseEnter={() => setHovered(true)}
                                onMouseLeave={() => setHovered(false)}
                                aria-label={`Lihat detail: ${img.title ?? img.alt ?? "gambar"}`}
                                className={`group/card relative block cursor-pointer ${s.item} ${v.card} ${subtitle ? "overflow-hidden" : ""}`}
                            >
                                <img
                                    src={img.src}
                                    alt={img.alt ?? ""}
                                    draggable={false}
                                    className={`h-full w-full ${variant === "image" ? `${s.fit} ${s.hover}` : ""} ${v.img}`}
                                />

                                {/* Alt text sebagai subtitle di bawah gambar */}
                                {subtitle && img.alt && (
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t from-black via-black/60 to-transparent px-3 pb-2.5 pt-8 text-left font-poppins text-xs font-[500] leading-snug text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] lg:text-sm"
                                    >
                                        {img.alt}
                                    </span>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal */}
            {selected && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setSelected(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selected.title ?? selected.alt ?? "Detail gambar"}
                >
                    <div
                        className="relative flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                        style={{ animation: "image-modal-in 200ms ease-out" }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelected(null)}
                            aria-label="Tutup"
                            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black"
                        >
                            <X size={22} />
                        </button>

                        {variant === "image" ? (
                            <img
                                src={selected.src}
                                alt={selected.alt ?? ""}
                                className="max-h-[70dvh] w-full bg-zinc-900 object-contain"
                            />
                        ) : (
                            <div className="flex items-center justify-center border-b border-zinc-100 bg-white p-8 sm:p-12">
                                <img
                                    src={selected.src}
                                    alt={selected.alt ?? ""}
                                    className="max-h-[40dvh] w-full max-w-md object-contain"
                                />
                            </div>
                        )}

                        {(selected.title || selected.description || selected.alt) && (
                            <div className="overflow-y-auto p-5">
                                <h3 className="font-poppins text-lg font-[600] text-slate-800">
                                    {selected.title ?? selected.alt}
                                </h3>
                                {selected.description && (
                                    <p className="mt-2 font-poppins text-sm text-slate-600">
                                        {selected.description}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}