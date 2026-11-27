import React from "react";

export default function TeamSkeleton() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-pulse">
      {/* Шапка */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-slate-200 rounded-xl" />
          <div className="h-4 w-72 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-10 w-40 bg-slate-200 rounded-2xl" />
      </div>

      {/* 4 KPI карточки */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-2xs h-20 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-3 w-20 bg-slate-200 rounded" />
              <div className="h-6 w-12 bg-slate-100 rounded" />
            </div>
            <div className="w-8 h-8 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Поиск и фильтры */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row gap-3">
        <div className="h-10 flex-1 bg-slate-100 rounded-2xl" />
        <div className="h-10 w-64 bg-slate-100 rounded-2xl" />
      </div>

      {/* Сетка карточек */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs h-56 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-slate-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-32 bg-slate-200 rounded" />
                <div className="h-3 w-40 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="h-12 bg-slate-50 rounded-2xl" />
            <div className="h-14 bg-slate-50 rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
