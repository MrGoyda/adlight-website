// app/services/_components/ServicesConsultationButton.tsx
"use client";

import { useModalStore } from "@/lib/store/useModalStore";
import { triggerHaptic } from "@/lib/haptics";

interface ServicesConsultationButtonProps {
  label?: string;
  source: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function ServicesConsultationButton({
  label = "Получить консультацию",
  source,
  title = "Получить консультацию специалиста",
  subtitle = "Оставьте контакты — подскажем оптимальный вариант вывески, сроки производства и стоимость под ваш фасад или интерьер.",
  className,
}: ServicesConsultationButtonProps) {
  const { openConsultation } = useModalStore();

  return (
    <button
      type="button"
      onClick={() => {
        triggerHaptic("medium");
        openConsultation({
          source,
          title,
          subtitle,
          buttonText: label,
        });
      }}
      className={
        className ||
        "inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white text-sm font-black shadow-md shadow-orange-600/20 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
      }
    >
      {label}
    </button>
  );
}
