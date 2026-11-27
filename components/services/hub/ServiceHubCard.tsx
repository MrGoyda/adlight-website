"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CatalogServiceItem } from "@/dictionaries/services/catalog-services";
import { SERVICES_HUB_DICT } from "@/dictionaries/services/catalog-services";
import { getServiceImageAlt } from "@/dictionaries/services/image-alts";

interface ServiceHubCardProps {
  item: CatalogServiceItem;
  onMouseDown: (e: React.MouseEvent) => void;
  onClick: (e: React.MouseEvent) => void;
}

const ServiceHubCard = React.memo(function ServiceHubCard({
  item,
  onMouseDown,
  onClick,
}: ServiceHubCardProps) {
  return (
    <li className="group relative flex flex-col min-w-0 rounded-3xl bg-white border border-slate-200/80 hover:border-orange-500/30 shadow-xs hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200 overflow-hidden shrink-0 w-[78vw] sm:w-auto snap-center">
      <Link
        href={item.link}
        onMouseDown={onMouseDown}
        onClick={onClick}
        className="flex flex-col flex-1 text-left"
      >
        <div className="relative w-full aspect-[16/10] shrink-0 bg-slate-100 overflow-hidden">
          <Image
            src={item.image}
            alt={item.imageAlt || getServiceImageAlt(item.link, item.title, SERVICES_HUB_DICT.altSuffix)}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-white text-slate-950 text-xs font-black shadow-xs">
            {item.price}
          </div>

          <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-slate-900 flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-[transform,opacity] duration-200 shadow-sm">
            <ArrowUpRight className="w-4 h-4 text-orange-600" />
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-1.5 flex-1">
          <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-950 group-hover:text-orange-600 transition-colors line-clamp-1">
            {item.title}
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed font-medium line-clamp-2">
            {item.description}
          </p>
        </div>
      </Link>
    </li>
  );
});

export default ServiceHubCard;
