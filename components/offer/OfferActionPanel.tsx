"use client";

import { ShieldCheck } from "lucide-react";
import Button from "@/components/ui/Button";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";
import { useModalStore } from "@/lib/store/useModalStore";
import { triggerHaptic } from "@/lib/haptics";
import { HOME_OFFER_DICT } from "@/dictionaries/quiz-configs";

interface OfferActionPanelProps {
  source: string;
  discountValue: string;
  whatsappMessage?: string;
  whatsappSource?: string;
}

export default function OfferActionPanel({
  source,
  discountValue,
  whatsappMessage = HOME_OFFER_DICT.whatsappMessage,
  whatsappSource = HOME_OFFER_DICT.whatsappSource,
}: OfferActionPanelProps) {
  const { openConsultation } = useModalStore();

  return (
    <div className="lg:col-span-5 flex flex-col justify-center space-y-3.5 lg:pl-4">
      <Button
        onClick={() => {
          triggerHaptic("medium");
          openConsultation({
            source,
            title: `${HOME_OFFER_DICT.consultModalTitlePrefix} ${discountValue}`,
            subtitle: `${HOME_OFFER_DICT.consultModalSubtitlePrefix} ${discountValue} ${HOME_OFFER_DICT.consultModalSubtitleSuffix}`,
            buttonText: HOME_OFFER_DICT.consultModalButton,
          });
        }}
        variant="solid"
        size="xl"
        className="w-full min-h-[56px] h-auto py-3.5 px-5 sm:px-7 bg-gradient-to-r from-orange-600 via-orange-500 to-red-500 hover:from-orange-500 hover:to-red-400 border border-orange-500/20 shadow-lg shadow-orange-500/15 rounded-2xl text-sm sm:text-base text-white font-extrabold leading-snug text-center"
      >
        {HOME_OFFER_DICT.consultCtaPrefix} {discountValue}{" "}
        {HOME_OFFER_DICT.consultCtaSuffix}
      </Button>

      <TrackedWhatsAppButton
        label={`${HOME_OFFER_DICT.whatsappCtaPrefix} ${discountValue}`}
        message={whatsappMessage}
        source={whatsappSource}
        className="w-full px-5 sm:px-7"
      />

      <div className="flex items-center justify-center gap-2 text-xs text-slate-600 font-medium pt-1 text-center">
        <ShieldCheck aria-hidden="true" className="w-4 h-4 text-slate-400 shrink-0" />
        <span>{HOME_OFFER_DICT.guaranteeNote}</span>
      </div>
    </div>
  );
}
