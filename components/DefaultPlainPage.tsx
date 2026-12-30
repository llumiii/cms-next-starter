export default function DefaultPlainPage({
  title,
}: {
  title: string;
}) {
  return (
    <div className="relative flex w-full flex-1 flex-col">
      <section className="relative w-full bg-zinc-100 text-black">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:22px_22px] opacity-15"
        />
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-4 px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
          <h1 className="font-poppins text-3xl font-[700] text-slate-900 lg:text-[40px]">
            {title}
          </h1>
        </div>
      </section>

      <section className="flex-1 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="font-poppins text-sm leading-relaxed text-slate-500 sm:text-base">
            Halaman ini belum memiliki konten.
          </p>
        </div>
      </section>
    </div>
  );
}
