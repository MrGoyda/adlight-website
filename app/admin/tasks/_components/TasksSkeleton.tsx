import React from "react";

export default function TasksSkeleton() {
  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-16 animate-pulse">
      {/* 4 KPI карточки цеха */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl sm:rounded-3xl p-4 border border-slate-200/90 shadow-2xs h-18 flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="h-3 w-16 bg-slate-200 rounded" />
              <div className="h-5 w-8 bg-slate-100 rounded" />
            </div>
            <div className="w-8 h-8 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Таб-бар */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-1.5 border border-slate-200/90 shadow-2xs flex items-center justify-between gap-2 h-14">
        <div className="flex gap-2">
          <div className="h-10 w-28 bg-slate-200 rounded-xl" />
          <div className="h-10 w-28 bg-slate-100 rounded-xl" />
          <div className="h-10 w-28 bg-slate-100 rounded-xl" />
        </div>
        <div className="h-10 w-36 bg-slate-200 rounded-xl mr-1" />
      </div>

      {/* Тулбар */}
      <div className="bg-white rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="h-9 w-64 bg-slate-100 rounded-2xl" />
        <div className="h-9 flex-1 bg-slate-100 rounded-2xl" />
      </div>

      {/* Канбан колонки */}
      <div className="flex gap-3.5 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-72 sm:w-80 shrink-0 bg-slate-50/80 rounded-3xl p-3 border border-slate-200/80 space-y-3 h-[60vh]">
            <div className="h-8 bg-slate-200 rounded-xl" />
            <div className="h-28 bg-white rounded-2xl shadow-2xs border border-slate-200/60" />
            <div className="h-28 bg-white rounded-2xl shadow-2xs border border-slate-200/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
