// app/design-code/_components/SectionHeader.tsx
// Server Component — переиспользуемая шапка секций памятки (DRY)

import FadeIn from "@/components/ui/FadeIn";

interface SectionHeaderProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  title: string;
  titleId?: string;
  subtitle?: string;
}

export default function SectionHeader({
  badge,
  badgeIcon,
  title,
  titleId,
  subtitle,
}: SectionHeaderProps) {
  return (
    <FadeIn direction="up">
      <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-14">
        {badge && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/50 text-orange-600 text-xs font-bold uppercase tracking-wider mb-4">
            {badgeIcon}
            {badge}
          </span>
        )}
        <h2
          id={titleId}
          className="text-3xl md:text-4xl font-black text-slate-950 mb-4 tracking-tight"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{subtitle}</p>
        )}
      </div>
    </FadeIn>
  );
}
