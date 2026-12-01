/** A closed leather diary with strap, ribbon and pen - built purely with CSS. */
export default function DiaryIllustration() {
  return (
    <div className="relative mx-auto h-80 w-64 sm:h-96 sm:w-72" role="img" aria-label="Illustration of a leather diary with a pen">
      {/* soft shadow on the table */}
      <div className="absolute inset-x-4 -bottom-6 h-10 rounded-[50%] bg-ink/20 blur-xl" aria-hidden="true" />

      <div className="absolute inset-0 animate-float" aria-hidden="true">
        {/* page edges peeking out on the right */}
        <div className="absolute top-3 -right-2 bottom-3 w-6 rounded-r-lg bg-[repeating-linear-gradient(to_bottom,#fffcf5_0,#fffcf5_3px,#e6d8bd_3px,#e6d8bd_4px)] shadow-inner" />

        {/* cover */}
        <div className="book-cover absolute inset-0 overflow-hidden rounded-2xl rounded-l-md">
          {/* spine */}
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/30 via-black/10 to-transparent" />
          <div className="absolute inset-y-0 left-8 w-px bg-white/10" />
          {/* stitching */}
          <div className="absolute inset-3 left-11 rounded-xl border-2 border-dashed border-parchment/30" />
          {/* embossed label */}
          <div className="absolute top-16 left-1/2 w-36 -translate-x-1/2 rounded-lg border border-parchment/60 bg-parchment/95 px-3 py-4 text-center shadow-md sm:w-40">
            <p className="font-hand text-3xl font-bold leading-none text-sienna-dark">Memories</p>
            <div className="mx-auto mt-2 h-px w-16 bg-sienna/40" />
            <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-ink-soft">Dear Diary</p>
          </div>
          {/* heart emblem */}
          <div className="absolute bottom-20 left-1/2 size-8 -translate-x-1/2 rotate-45 rounded-sm bg-parchment/25">
            <span className="absolute -top-4 left-0 size-8 rounded-full bg-parchment/25" />
            <span className="absolute top-0 -left-4 size-8 rounded-full bg-parchment/25" />
          </div>
        </div>

        {/* elastic strap */}
        <div className="absolute inset-y-0 right-8 w-4 bg-gradient-to-r from-[#4a2416] via-[#5e2f1d] to-[#4a2416] shadow-[2px_0_6px_rgba(0,0,0,.25)]" />

        {/* ribbon bookmark */}
        <div className="absolute -bottom-10 left-20 h-14 w-4 bg-sage [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
      </div>

      {/* fountain pen */}
      <div className="absolute -right-10 bottom-4 h-56 w-3.5 rotate-[24deg] sm:-right-14" aria-hidden="true">
        <div className="h-10 rounded-t-full bg-gradient-to-r from-[#2b2b2b] to-[#4a4a4a]" />
        <div className="h-1.5 bg-[#c9a45c]" />
        <div className="h-36 bg-gradient-to-r from-[#2b2b2b] via-[#555] to-[#2b2b2b]" />
        <div className="mx-auto h-6 w-2.5 bg-[#c9a45c] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      </div>

      {/* floating petals */}
      <span className="absolute -top-6 -left-8 size-4 rounded-full rounded-tl-none bg-[#e8b9a6]" aria-hidden="true" />
      <span className="absolute top-10 -left-14 size-3 rounded-full rounded-br-none bg-sage/60" aria-hidden="true" />
      <span className="absolute -top-2 right-0 size-3 rounded-full rounded-tr-none bg-[#e8b9a6]/80" aria-hidden="true" />
    </div>
  );
}
