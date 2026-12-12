"use client";

import React from "react";
import Link from "next/link";
import { COMMON_HEADER_DICT, COMMON_NAV_LINKS } from "@/dictionaries/common";

interface MobileMenuNavLinksProps {
  onLinkClick: () => void;
}

export default function MobileMenuNavLinks({ onLinkClick }: MobileMenuNavLinksProps) {
  const mainLinks = COMMON_NAV_LINKS.filter((link) => link.href !== "/calculator");

  return (
    <nav aria-label="Основные разделы" className="space-y-2.5">
      <p className="pl-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
        {COMMON_HEADER_DICT.mobileMenu.pagesTitle}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {mainLinks.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="flex items-center justify-center rounded-xl border border-slate-200/60 bg-slate-50 p-3 text-center text-sm font-extrabold text-slate-700 transition-colors duration-200 hover:border-orange-500/20 hover:bg-slate-100/50 hover:text-orange-600 active:scale-[0.97]"
            onClick={onLinkClick}
          >
            {page.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
