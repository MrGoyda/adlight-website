"use client";

import React, { useMemo, useState } from "react";
import type { PublicPortfolioProject } from "@/lib/portfolioDb";
import { ProjectCategory } from "@/lib/projectsData";
import { HIGHLIGHT_COLLECTIONS, HighlightDefinition } from "@/dictionaries/portfolio-stories";
import PortfolioHighlightCircles, {
  HighlightCollection,
} from "./portfolio/PortfolioHighlightCircles";
import PortfolioFeaturedCard from "./portfolio/PortfolioFeaturedCard";
import PortfolioStoryModal from "./PortfolioStoryModal";

interface PortfolioHighlightsHeroProps {
  projects: PublicPortfolioProject[];
  children: React.ReactNode;
  highlightDefinitions?: HighlightDefinition[];
  highlightsTitle?: string;
}

export default function PortfolioHighlightsHero({
  projects,
  children,
  highlightDefinitions = HIGHLIGHT_COLLECTIONS,
  highlightsTitle,
}: PortfolioHighlightsHeroProps) {
  const [activeCollectionIdx, setActiveCollectionIdx] = useState<number | null>(null);
  const [activeProjectIndex, setActiveProjectIndex] = useState<number | null>(null);

  const highlights = useMemo<HighlightCollection[]>(() => {
    const list: HighlightCollection[] = [];
    for (const def of highlightDefinitions) {
      const matched =
        def.id === "fresh"
          ? projects.slice(0, 6)
          : projects.filter((p) => p.categories.includes(def.id as ProjectCategory));
      if (matched.length > 0) {
        list.push({
          id: def.id,
          label: def.label,
          projects: matched,
          cover: matched[0].image,
        });
      }
    }
    return list;
  }, [projects, highlightDefinitions]);

  const featuredList = useMemo(() => {
    const featured = projects.filter((p) => p.isFeatured);
    return featured.length > 0 ? featured.slice(0, 8) : projects.slice(0, 8);
  }, [projects]);

  return (
    <div className="container mx-auto px-4 relative z-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Левая колонка: контент + сторис-кружки */}
        <div className="lg:col-span-7 min-w-0 space-y-6 sm:space-y-8">
          {children}

          <PortfolioHighlightCircles
            collections={highlights}
            title={highlightsTitle}
            onSelectCollection={(colIdx) => {
              setActiveCollectionIdx(colIdx);
              setActiveProjectIndex(0);
            }}
          />
        </div>

        {/* Правая колонка: интерактивная карточка портфолио (только на lg+) */}
        <div className="hidden lg:block lg:col-span-5">
          <PortfolioFeaturedCard
            projects={featuredList}
            isStoryOpen={activeCollectionIdx !== null}
            onOpenStory={(projIdx) => {
              setActiveCollectionIdx(0);
              setActiveProjectIndex(projIdx);
            }}
          />
        </div>
      </div>

      {/* Stories Modal с переключением между кружками */}
      <PortfolioStoryModal
        projects={
          activeCollectionIdx !== null && highlights[activeCollectionIdx]
            ? highlights[activeCollectionIdx].projects
            : []
        }
        activeProjectIndex={activeProjectIndex}
        collectionTitle={
          activeCollectionIdx !== null && highlights[activeCollectionIdx]
            ? highlights[activeCollectionIdx].label
            : undefined
        }
        onClose={() => {
          setActiveProjectIndex(null);
          setActiveCollectionIdx(null);
        }}
        onSelectProject={(idx) => setActiveProjectIndex(idx)}
        onNextCollection={
          activeCollectionIdx !== null && activeCollectionIdx < highlights.length - 1
            ? () => {
                setActiveCollectionIdx(activeCollectionIdx + 1);
                setActiveProjectIndex(0);
              }
            : undefined
        }
        onPrevCollection={
          activeCollectionIdx !== null && activeCollectionIdx > 0
            ? () => {
                setActiveCollectionIdx(activeCollectionIdx - 1);
                setActiveProjectIndex(0);
              }
            : undefined
        }
      />
    </div>
  );
}
