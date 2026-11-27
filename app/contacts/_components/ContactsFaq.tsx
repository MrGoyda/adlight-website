import { ChevronDown } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import { CONTACTS_DICT } from "@/dictionaries/contacts";

interface ContactsFaqProps {
  activeFaq: number | null;
  setActiveFaq: (index: number | null) => void;
  triggerHaptic: () => void;
}

export default function ContactsFaq({
  activeFaq,
  setActiveFaq,
  triggerHaptic,
}: ContactsFaqProps) {
  const dict = CONTACTS_DICT.faq;

  return (
    <section className="py-16 bg-white border-b border-slate-200">
      <div className="container mx-auto px-4 max-w-4xl">
        <FadeIn direction="up">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight text-center mb-10">
            {dict.title}
          </h2>
        </FadeIn>
        <div className="space-y-4">
          {dict.items.map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <FadeIn key={idx} direction="up" delay={idx * 0.08}>
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 hover:bg-slate-50 transition-colors shadow-sm">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      triggerHaptic();
                      setActiveFaq(isOpen ? null : idx);
                    }}
                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none cursor-pointer"
                  >
                    <span className="font-extrabold text-slate-950 text-base md:text-lg pr-4">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-700 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 py-5 border-t border-slate-200 text-slate-900 text-sm md:text-base leading-relaxed font-semibold bg-white">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
