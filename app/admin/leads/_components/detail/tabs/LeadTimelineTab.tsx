"use client";

import React from "react";
import { Clock, MessageSquare, Trash2 } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { LeadActivityItem, LeadChecklistState } from "../../../_types/leadDetailTypes";

interface LeadTimelineTabProps {
  checklist?: LeadChecklistState;
  onToggleChecklistItem?: (itemId: string) => void;
  activities: LeadActivityItem[];
  onDeleteActivity?: (activityId: string) => void;
  onAddNote?: (text: string) => Promise<void>;
  isAddingNote?: boolean;
}

export default function LeadTimelineTab({
  activities,
  onDeleteActivity,
}: LeadTimelineTabProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Список активностей / Таймлайн событий сделки */}
      <div className="space-y-2">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block px-1">
          История событий ({activities?.length || 0})
        </span>

        {!activities || activities.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-bold">
            В истории пока нет записей. Добавьте первую заметку выше.
          </div>
        ) : (
          activities.map((act) => (
            <div
              key={act.id}
              className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5 relative group"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-black text-slate-800">
                  <MessageSquare className="w-3.5 h-3.5 text-orange-500" />
                  <span>{act.author || "Менеджер"}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(act.createdAt).toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic("medium");
                      if (onDeleteActivity) onDeleteActivity(act.id);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition cursor-pointer active:scale-90 ml-1"
                    title="Удалить запись"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs font-medium text-slate-800 whitespace-pre-wrap leading-relaxed">
                {act.text}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
