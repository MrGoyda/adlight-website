"use client";

import { useMemo } from "react";
import { ArrowRight, CheckCircle, BookOpen, ShieldCheck } from "lucide-react";
import {
  ASTANA_APPROVAL_AUTHORITIES,
  DESIGN_CODE_BLOCK_DICT,
} from "@/dictionaries/common";
import { buildDesignCodeJsonLd } from "@/lib/designCodeSchema";
import Button from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { useModalStore } from "@/lib/store/useModalStore";
import DesignCodeDocumentCard from "@/components/design-code/DesignCodeDocumentCard";

interface DesignCodeBlockProps {
  id?: string;
  title?: string;
  description?: string;
  source?: string;
}

export default function DesignCodeBlock({
  id = "design-code",
  title,
  description = DESIGN_CODE_BLOCK_DICT.subtitle,
  source = DESIGN_CODE_BLOCK_DICT.source,
}: DesignCodeBlockProps) {
  const { openConsultation } = useModalStore();

  const schemaTitle =
    title ||
    `${DESIGN_CODE_BLOCK_DICT.titleLead}${DESIGN_CODE_BLOCK_DICT.titleAccent}`;

  const designCodeJsonLd = useMemo(
    () =>
      buildDesignCodeJsonLd({
        title: schemaTitle,
        description,
        sectionId: id,
      }),
    [schemaTitle, description, id]
  );

  const handleOpenConsultation = () => {
    triggerHaptic("medium");
    openConsultation({
      source,
      title: DESIGN_CODE_BLOCK_DICT.modal.title,
      subtitle: DESIGN_CODE_BLOCK_DICT.modal.subtitle,
      buttonText: DESIGN_CODE_BLOCK_DICT.modal.buttonText,
    });
  };

  return (
    <section
      id={id}
      aria-labelledby="design-code-heading"
      className="py-12 lg:py-16 bg-slate-50/70 relative overflow-hidden border-y border-slate-200/70"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(designCodeJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.04)_0%,transparent_70%)] rounded-full pointer-events-none"
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Левая колонка: оффер, этапы и 3 инстанции Астаны */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 border border-orange-200/60 text-orange-600 text-[11px] font-black uppercase tracking-wider">
              {DESIGN_CODE_BLOCK_DICT.badge}
            </div>

            <h2
              id="design-code-heading"
              className="text-2xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-[1.1]"
            >
              {title ? (
                title
              ) : (
                <>
                  {DESIGN_CODE_BLOCK_DICT.titleLead}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-orange-600 to-red-600">
                    {DESIGN_CODE_BLOCK_DICT.titleAccent}
                  </span>
                </>
              )}
            </h2>

            <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed font-medium">
              {description}
            </p>

            <ul className="space-y-4 pt-2">
              {DESIGN_CODE_BLOCK_DICT.checklist.map((item) => (
                <li key={item.id} className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="p-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100/80 rounded-lg mt-0.5 shrink-0"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </span>
                  <div>
                    <strong className="text-slate-950 font-extrabold text-sm block">
                      {item.title}
                    </strong>
                    <span className="text-slate-600 text-xs font-medium leading-relaxed block">
                      {item.description}
                    </span>

                    {item.showAuthorities && (
                      <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-600 font-semibold mt-1.5">
                        {ASTANA_APPROVAL_AUTHORITIES.map((auth) => (
                          <li key={auth.id}>
                            <span className="text-slate-900 font-bold">
                              {auth.name}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <Button
                onClick={handleOpenConsultation}
                variant="solid"
                className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700"
                leftIcon={<ShieldCheck aria-hidden="true" className="w-5 h-5" />}
                rightIcon={
                  <ArrowRight
                    aria-hidden="true"
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                  />
                }
              >
                {DESIGN_CODE_BLOCK_DICT.actions.primaryLabel}
              </Button>

              <Button
                href={DESIGN_CODE_BLOCK_DICT.actions.guideHref}
                onClick={() => triggerHaptic("light")}
                variant="lightOutline"
                className="w-full sm:w-auto"
                leftIcon={
                  <BookOpen aria-hidden="true" className="w-5 h-5 text-slate-400" />
                }
              >
                {DESIGN_CODE_BLOCK_DICT.actions.guideLabel}
              </Button>
            </div>
          </div>

          {/* Правая колонка: реальный документ с 3 печатями */}
          <DesignCodeDocumentCard />
        </div>
      </div>
    </section>
  );
}
