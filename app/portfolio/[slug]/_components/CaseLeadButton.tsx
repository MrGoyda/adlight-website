"use client";

import Button from "@/components/ui/Button";
import { useModalStore } from "@/lib/store/useModalStore";
import { triggerHaptic } from "@/lib/haptics";
import { PORTFOLIO_DICT } from "@/dictionaries/portfolio";

interface CaseLeadButtonProps {
  projectTitle: string;
}

export function CaseLeadButton({ projectTitle }: CaseLeadButtonProps) {
  const { openConsultation } = useModalStore();
  const d = PORTFOLIO_DICT.caseDetails;

  return (
    <Button
      variant="solid"
      size="lg"
      onClick={() => {
        triggerHaptic("medium");
        openConsultation({
          source: `Кейс Hero: ${projectTitle}`,
          title: d.heroLeadModalTitle,
          subtitle: d.heroLeadModalSubtitle,
          buttonText: d.heroLeadModalButton,
        });
      }}
      className="w-full sm:w-auto min-h-[56px] h-14 px-8 rounded-2xl text-sm sm:text-base font-extrabold shadow-lg shadow-orange-500/20"
    >
      {d.heroLeadCta}
    </Button>
  );
}
