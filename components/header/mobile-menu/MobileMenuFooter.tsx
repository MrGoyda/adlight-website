"use client";

import React from "react";
import Link from "next/link";
import { Instagram, Send, User, FileText } from "lucide-react";
import { SITE_CONTACTS } from "@/config/site";
import { COMMON_HEADER_DICT } from "@/dictionaries/common";
import Button from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { trackClientConversion } from "@/lib/clientAnalytics";
import { triggerHaptic } from "@/lib/haptics";
import { useModalStore } from "@/lib/store/useModalStore";

interface MobileMenuFooterProps {
  onClose: () => void;
  onLinkClick: () => void;
}

export default function MobileMenuFooter({ onClose, onLinkClick }: MobileMenuFooterProps) {
  const { openConsultation } = useModalStore();

  const handleOpenConsultation = () => {
    triggerHaptic("medium");
    onClose();
    openConsultation({
      source: COMMON_HEADER_DICT.mobileMenu.modalSource,
      title: COMMON_HEADER_DICT.mobileMenu.modalTitle,
      subtitle: COMMON_HEADER_DICT.mobileMenu.modalSubtitle,
    });
  };

  const handleWhatsappClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const { getTrackedWhatsappUrl } = await import("@/lib/clickTracker");
    const url = await getTrackedWhatsappUrl(
      SITE_CONTACTS.phoneRaw.replace("+", ""),
      COMMON_HEADER_DICT.whatsappMessage,
      "Mobile Menu"
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="px-5 py-4 pb-safe-4 bg-white border-t border-slate-100 space-y-3 shrink-0">
      {/* Соцсети */}
      <div className="flex justify-center gap-4">
        <a
          href={SITE_CONTACTS.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackClientConversion("click_instagram", {
              page_location: typeof window !== "undefined" ? window.location.href : "",
              form_name: "Mobile Menu Instagram",
            })
          }
          className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-pink-600 hover:text-white hover:border-transparent transition-colors duration-200 active:scale-90"
          aria-label="Наш Instagram"
        >
          <Instagram aria-hidden="true" className="w-4 h-4" />
        </a>
        <a
          href={SITE_CONTACTS.socials.telegram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackClientConversion("click_telegram", {
              page_location: typeof window !== "undefined" ? window.location.href : "",
              form_name: "Mobile Menu Telegram",
            })
          }
          className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-blue-500 hover:text-white hover:border-transparent transition-colors duration-200 active:scale-90"
          aria-label="Наш Telegram"
        >
          <Send aria-hidden="true" className="w-4 h-4 ml-0.5" />
        </a>
        <a
          href={SITE_CONTACTS.socials.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsappClick}
          className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-[#25D366] hover:text-white hover:border-transparent transition-colors duration-200 active:scale-90 cursor-pointer"
          aria-label="Наш WhatsApp"
        >
          <WhatsAppIcon className="w-4 h-4" />
        </a>
      </div>

      {/* Кнопки CRM и Заявка */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link href="/admin/leads" onClick={onLinkClick} className="w-full">
          <Button
            variant="lightGlass"
            className="w-full text-slate-800 border border-slate-200 text-xs py-3"
          >
            <span className="flex items-center gap-1.5 justify-center">
              <User className="w-3.5 h-3.5 text-orange-500" /> {COMMON_HEADER_DICT.mobileMenu.crmLabel}
            </span>
          </Button>
        </Link>
        <Button
          variant="solid"
          onClick={handleOpenConsultation}
          className="w-full py-3 text-xs font-extrabold"
        >
          <span className="flex items-center gap-1.5 justify-center">
            <FileText className="w-3.5 h-3.5" /> {COMMON_HEADER_DICT.mobileMenu.requestLabel}
          </span>
        </Button>
      </div>
    </div>
  );
}
