import Skeleton from "@/components/ui/Skeleton";

export default function CalculatorLoading() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="container mx-auto max-w-3xl space-y-3 px-4 py-10 text-center md:py-14">
          <Skeleton className="mx-auto h-6 w-40 rounded-full" />
          <Skeleton className="mx-auto h-10 w-3/4" />
          <Skeleton className="mx-auto h-5 w-5/6" />
        </div>
      </div>

      <div className="container mx-auto px-4 pb-24 pt-8 lg:pb-12">
        {/* Category anchor pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Skeleton className="h-9 w-36 rounded-full" />
          <Skeleton className="h-9 w-44 rounded-full" />
          <Skeleton className="h-9 w-48 rounded-full" />
          <Skeleton className="h-9 w-52 rounded-full" />
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_370px]">
          {/* Price table skeleton */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-72" />
            <div className="space-y-3 pt-2">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          </div>

          {/* Estimate panel skeleton */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
