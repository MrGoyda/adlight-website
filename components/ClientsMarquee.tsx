import Image from "next/image";
import { getCdnUrl } from "@/lib/serverUtils";
import { CLIENTS, CLIENTS_SECTION_DICT } from "@/dictionaries/clients";

export default function ClientsMarquee() {
  return (
    <section
      aria-labelledby="clients-heading"
      className="py-12 bg-white border-b border-slate-200/60 relative z-20 overflow-hidden"
    >
      <div className="container mx-auto px-4 mb-8">
        <h2
          id="clients-heading"
          className="text-center text-slate-400 text-[10px] md:text-xs uppercase tracking-[0.35em] font-black"
        >
          {CLIENTS_SECTION_DICT.heading}
        </h2>
      </div>

      {/* Семантический текстовый перечень брендов для скринридеров и AI-краулеров */}
      <p className="sr-only">{CLIENTS_SECTION_DICT.aiSummary}</p>

      <div className="relative flex items-center overflow-hidden group">
        {/* Subtle side shading fades for seamless premium look */}
        <div className="absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-white via-white/50 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-white via-white/50 to-transparent z-10 pointer-events-none" />

        <ul
          style={{ animationDuration: "75s" }}
          className="flex w-max shrink-0 animate-marquee will-change-transform group-hover:[animation-play-state:paused] py-3"
        >
          {CLIENTS.map((client, index) => (
            <li
              key={`${client.name}-${index}`}
              className="relative h-11 md:h-12 w-32 md:w-36 mx-8 md:mx-12 shrink-0 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-[filter,opacity] duration-200 ease-in-out cursor-default"
            >
              <Image
                src={getCdnUrl(client.src)}
                alt={client.alt}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 96px, 144px"
                loading="lazy"
              />
            </li>
          ))}
        </ul>

        {/* Декоративный дубль для бесшовного цикла (alt="" чтобы не дублировать картинки в поиске) */}
        <div
          aria-hidden="true"
          style={{ animationDuration: "75s" }}
          className="flex w-max shrink-0 animate-marquee will-change-transform group-hover:[animation-play-state:paused] py-3"
        >
          {CLIENTS.map((client, index) => (
            <div
              key={`clone-${client.name}-${index}`}
              className="relative h-11 md:h-12 w-32 md:w-36 mx-8 md:mx-12 shrink-0 flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-[filter,opacity] duration-200 ease-in-out cursor-default"
            >
              <Image
                src={getCdnUrl(client.src)}
                alt=""
                fill
                className="object-contain"
                sizes="(max-width: 768px) 96px, 144px"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
