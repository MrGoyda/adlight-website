"use client";

import { useEffect, useState } from "react";
import { Instagram, Sparkles, ArrowRight } from "lucide-react";
import { useModalStore } from "@/lib/store/useModalStore";

export default function InstagramVisitorOffer({ projectTitle }: { projectTitle: string }) {
  const [isFromInstagram, setIsFromInstagram] = useState(false);
  const { openConsultation } = useModalStore();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utmSource = params.get("utm_source") || sessionStorage.getItem("utm_source") || "";
      if (utmSource.toLowerCase().includes("instagram")) {
        setIsFromInstagram(true);
      }
    } catch {
      // ignore
    }
  }, []);

  if (!isFromInstagram) return null;

  return (
    <div className="mb-8 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-pink-50 via-orange-50/70 to-amber-50 border border-pink-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-600 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
          <Instagram className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-pink-700">
            <Sparkles className="w-3.5 h-3.5" /> Спецпредложение для подписчиков Instagram
          </div>
          <p className="text-sm font-bold text-slate-800 mt-0.5">
            Сделаем бесплатную 3D-привязку похожего проекта на ваш фасад и точную смету за 15 минут.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          openConsultation({
            source: `Instagram Кейс: ${projectTitle}`,
            title: "Расчёт проекта из Instagram",
            subtitle: `Оставьте номер — подготовим смету и бесплатную визуализацию по образцу «${projectTitle}».`,
            buttonText: "Получить расчёт и макет",
          })
        }
        className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
      >
        Забрать расчёт <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
