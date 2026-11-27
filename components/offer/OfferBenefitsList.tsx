import { CheckCircle2 } from "lucide-react";
import type { OfferBenefitItem } from "@/dictionaries/quiz-configs";

interface OfferBenefitsListProps {
  benefits: readonly (OfferBenefitItem & { titleSuffix?: string })[];
  discountValue: string;
}

export default function OfferBenefitsList({
  benefits,
  discountValue,
}: OfferBenefitsListProps) {
  return (
    <ul className="grid sm:grid-cols-2 gap-3.5 pt-4 border-t border-slate-100">
      {benefits.map((benefit) => {
        const benefitTitle =
          benefit.id === "discount"
            ? `${benefit.title} ${discountValue} ${benefit.titleSuffix ?? ""}`.trim()
            : benefit.title;

        return (
          <li key={benefit.id} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="p-1 bg-green-50 border border-green-200 text-green-600 rounded-lg mt-0.5 shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <div>
              <strong className="text-slate-950 text-sm block leading-snug">
                {benefitTitle}
              </strong>
              <span className="text-slate-600 text-xs font-medium leading-relaxed">
                {benefit.description}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
