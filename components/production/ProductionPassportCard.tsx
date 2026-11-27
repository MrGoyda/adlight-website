import Image from "next/image";
import { SITE_CONTACTS } from "@/config/site";
import { PRODUCTION_SECTION_DICT } from "@/dictionaries/production";

export default function ProductionPassportCard() {
  const { passport } = PRODUCTION_SECTION_DICT;

  return (
    <div className="lg:col-span-5 relative">
      <figure className="relative bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-[0_12px_36px_rgba(15,23,42,0.04)] lg:-rotate-1 lg:hover:rotate-0 transition-transform duration-500">
        <figcaption className="flex items-center justify-between mb-5 border-b border-slate-100 pb-4">
          <div>
            <div className="text-slate-950 font-black text-sm">{passport.title}</div>
            <div className="text-orange-600 text-[11px] font-black uppercase tracking-wider mt-0.5">
              {SITE_CONTACTS.address}
            </div>
          </div>
        </figcaption>

        <div className="aspect-[4/5] max-h-[400px] w-full bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden relative group">
          <Image
            src={passport.imagePath}
            alt={passport.imageAlt}
            fill
            loading="lazy"
            className="object-cover object-center transition duration-700 lg:group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        </div>

        <div className="mt-5 bg-slate-50 border border-slate-200/70 rounded-2xl p-4 space-y-3.5">
          <div>
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider block mb-2">
              {passport.equipmentTitle}
            </span>
            <ul className="flex flex-wrap gap-1.5">
              {passport.equipment.map((item) => (
                <li
                  key={item}
                  className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-mono text-[11px] font-bold rounded-lg"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-200/70 pt-3">
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider block mb-2">
              {passport.staffTitle}
            </span>
            <ul className="flex flex-wrap gap-1.5">
              {passport.staff.map((role) => (
                <li
                  key={role}
                  className="px-2.5 py-1 bg-slate-900 text-white text-[11px] font-extrabold rounded-lg"
                >
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </figure>
    </div>
  );
}
