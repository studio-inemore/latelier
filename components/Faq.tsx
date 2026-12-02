import { FAQ } from "@/lib/faq";

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="px-6 pb-28 lg:px-12 lg:pb-40">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-display text-[1.3rem] italic leading-snug text-brun font-medium">Questions fréquentes</p>
          <h2 id="faq-title" className="mt-5 font-display text-5xl font-light leading-[1.02] tracking-tight text-cacao lg:text-6xl">
            Avant de <em className="font-normal italic text-brun">réserver</em>
          </h2>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-brun/20 py-6 first:border-t">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl text-cacao [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="text-3xl text-terre transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-4 max-w-[60ch] text-[0.95rem] leading-relaxed text-cacao/75">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
