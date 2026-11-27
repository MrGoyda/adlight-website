import Image from "next/image";
import { CheckCircle, FileCheck } from "lucide-react";
import { DESIGN_CODE_BLOCK_DICT } from "@/dictionaries/common";

interface DesignCodeDocumentCardProps {
  title?: string;
  status?: string;
  imageSrc?: string;
  imageAlt?: string;
  caption?: string;
}

export default function DesignCodeDocumentCard({
  title = DESIGN_CODE_BLOCK_DICT.documentCard.title,
  status = DESIGN_CODE_BLOCK_DICT.documentCard.status,
  imageSrc = DESIGN_CODE_BLOCK_DICT.documentCard.imageSrc,
  imageAlt = DESIGN_CODE_BLOCK_DICT.documentCard.imageAlt,
  caption = DESIGN_CODE_BLOCK_DICT.documentCard.caption,
}: DesignCodeDocumentCardProps) {
  return (
    <div className="lg:col-span-5 relative">
      <figure className="relative bg-white border border-slate-200/90 p-5 sm:p-6 rounded-3xl shadow-[0_12px_36px_rgba(15,23,42,0.04)] lg:rotate-1 lg:hover:rotate-0 transition-transform duration-500">
        <div className="flex items-center gap-3 mb-5 border-b border-slate-100 pb-4">
          <div
            aria-hidden="true"
            className="w-10 h-10 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center shrink-0"
          >
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-slate-950 font-black text-sm">{title}</div>
            <div className="text-emerald-600 text-[10px] font-black uppercase tracking-wider">
              {status}
            </div>
          </div>
        </div>

        <div className="aspect-video bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden relative">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 40vw"
            loading="lazy"
          />
        </div>

        <figcaption className="mt-5 bg-emerald-50/60 border border-emerald-100/80 rounded-2xl p-4 flex items-start gap-3">
          <CheckCircle
            aria-hidden="true"
            className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
          />
          <p className="text-slate-700 text-xs leading-relaxed font-semibold">
            {caption}
          </p>
        </figcaption>
      </figure>
    </div>
  );
}
