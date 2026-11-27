"use client";

import { useModalStore } from "@/lib/store/useModalStore";
import { triggerHaptic } from "@/lib/haptics";
import { HOME_HERO_DICT } from "@/dictionaries/portfolio-stories";
import Button from "@/components/ui/Button";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";

interface HeroCtaButtonsProps {
  justifyStart?: boolean;
  consultationLabel?: string;
  consultationSource?: string;
  consultationTitle?: string;
  consultationSubtitle?: string;
  consultationButtonText?: string;
  whatsappLabel?: string;
  whatsappMessage?: string;
  whatsappSource?: string;
}

export default function HeroCtaButtons({
  justifyStart = false,
  consultationLabel = HOME_HERO_DICT.actions.consultationLabel,
  consultationSource = HOME_HERO_DICT.actions.consultationSource,
  consultationTitle = HOME_HERO_DICT.actions.consultationTitle,
  consultationSubtitle = HOME_HERO_DICT.actions.consultationSubtitle,
  consultationButtonText = HOME_HERO_DICT.actions.consultationButtonText,
  whatsappLabel = HOME_HERO_DICT.actions.whatsappLabel,
  whatsappMessage = HOME_HERO_DICT.actions.whatsappMessage,
  whatsappSource = HOME_HERO_DICT.actions.whatsappSource,
}: HeroCtaButtonsProps) {
  const { openConsultation } = useModalStore();

  return (
    <div
      className={`flex flex-wrap items-center gap-3.5 pt-2 ${
        justifyStart ? "justify-start" : "justify-center"
      }`}
    >
      <Button
        variant="solid"
        size="lg"
        onClick={() => {
          triggerHaptic("medium");
          openConsultation({
            source: consultationSource,
            title: consultationTitle,
            subtitle: consultationSubtitle,
            buttonText: consultationButtonText,
          });
        }}
        className="w-full sm:w-auto min-h-[56px] h-14 px-8 rounded-2xl text-sm sm:text-base font-extrabold shadow-lg shadow-orange-500/20"
      >
        {consultationLabel}
      </Button>

      <TrackedWhatsAppButton
        label={whatsappLabel}
        message={whatsappMessage}
        source={whatsappSource}
        className="w-full sm:w-auto h-14 px-7 text-sm sm:text-base shadow-[#25D366]/20"
      />
    </div>
  );
}
