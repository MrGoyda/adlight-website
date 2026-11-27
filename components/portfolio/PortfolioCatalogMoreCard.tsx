"use client";

import Link from "next/link";
import { ArrowRight, Folder } from "lucide-react";
import { PORTFOLIO_BENTO_DICT } from "@/dictionaries/portfolio-stories";
import { triggerHaptic } from "@/lib/haptics";

interface PortfolioCatalogMoreCardProps {
  totalCount: number;
  href?: string;
}

export default function PortfolioCatalogMoreCard({
  totalCount,
  href = "/portfolio",
}: PortfolioCatalogMoreCardProps) {
  return (
    <li className="flex-none w-[220px] sm:w-[240px] h-[340px] sm:h-[370px] snap-center sm:snap-start">
      <Link
        href={href}
        draggable={false}
        onClick={() => triggerHaptic("light")}
        className="group flex flex-col justify-between h-full w-full rounded-3xl bg-white border border-slate-200/90 hover:border-orange-300 p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-300"
      >
        <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/70 text-orange-600 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
          <Folder className="w-5 h-5" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-orange-600">
            {totalCount}+ объектов
          </p>
          <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight">
            {PORTFOLIO_BENTO_DICT.moreCardTitle}
          </h3>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 group-hover:text-orange-600 transition-colors pt-1">
            {PORTFOLIO_BENTO_DICT.moreCardCta}
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </Link>
    </li>
  );
}
