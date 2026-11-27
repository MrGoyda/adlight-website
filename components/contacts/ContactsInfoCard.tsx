"use client";

import { Clock, MapPin, Phone } from "lucide-react";
import { SITE_CONTACTS } from "@/config/site";
import { cn } from "@/lib/utils";
import { triggerHaptic } from "@/lib/haptics";
import { MapRouteButtons } from "@/components/contacts/MapRouteButtons";
import TrackedWhatsAppButton from "@/components/ui/TrackedWhatsAppButton";
import type { ContactLocation, ContactsDictionary } from "@/lib/contactsSchema";

interface ContactsInfoCardProps {
  locations: ContactLocation[];
  activeLocation: ContactLocation;
  dictionary: ContactsDictionary;
  showContactDetails?: boolean;
  onSelectLocation: (id: ContactLocation["id"]) => void;
}

export function ContactsInfoCard({
  locations,
  activeLocation,
  dictionary,
  showContactDetails = true,
  onSelectLocation,
}: ContactsInfoCardProps) {
  const handlePhoneClick = async () => {
    triggerHaptic("light");
    const { handleTrackedClick } = await import("@/lib/clickTracker");
    handleTrackedClick({ type: "phone", source: "ContactsSection" });
  };

  return (
    <div className="w-full rounded-3xl border border-slate-200/80 border-t-4 border-t-orange-500 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8 lg:max-w-md">
      <div className="space-y-2">
        <span className="block text-[11px] font-black uppercase tracking-widest text-orange-600">
          {dictionary.badge}
        </span>
        <h2
          id="contacts-heading"
          className="text-2xl font-black leading-none tracking-tight text-slate-950 sm:text-3xl"
        >
          {dictionary.title}
        </h2>
      </div>

      {/* Переключатель точек: Цех / Офис */}
      <div
        role="group"
        aria-label="Выбор адреса ADLight"
        className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
      >
        {locations.map((loc) => {
          const isSelected = loc.id === activeLocation.id;
          return (
            <button
              key={loc.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                triggerHaptic("light");
                onSelectLocation(loc.id);
              }}
              className={cn(
                "cursor-pointer truncate rounded-lg px-2.5 py-2 text-[11px] font-extrabold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:px-3 sm:text-xs",
                isSelected
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {loc.tabLabel} — {loc.street}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-5">
        {/* Адрес */}
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100/60 bg-orange-50 text-orange-600">
            <MapPin aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="text-left">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {dictionary.addressLabel}
            </span>
            <p className="text-base font-extrabold leading-tight text-slate-900">
              г. {activeLocation.city}, {activeLocation.street}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              {activeLocation.note}
            </p>
          </div>
        </div>

        {showContactDetails && (
          <>
            {/* Режим работы */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100/40 bg-orange-50/60 text-orange-600">
                <Clock aria-hidden="true" className="h-5 w-5" />
              </div>
              <div className="text-left">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {dictionary.hoursLabel}
                </span>
                <p className="text-base font-extrabold leading-tight text-slate-900">
                  {dictionary.hoursValue}
                </p>
                <span className="mt-1 block text-[11px] font-black uppercase tracking-wider text-emerald-700">
                  {dictionary.whatsappNote}
                </span>
              </div>
            </div>

            {/* Телефон */}
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100/60 bg-orange-50 text-orange-600">
                <Phone aria-hidden="true" className="h-5 w-5" />
              </div>
              <div className="text-left">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {dictionary.phoneLabel}
                </span>
                <a
                  href={`tel:${SITE_CONTACTS.phoneRaw}`}
                  onClick={handlePhoneClick}
                  className="block text-base font-extrabold leading-tight text-slate-900 transition-colors hover:text-orange-600"
                >
                  {SITE_CONTACTS.phone}
                </a>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Быстрые действия: 2GIS, Яндекс, Google Maps, WhatsApp */}
      <div className="mt-6 space-y-2.5">
        <MapRouteButtons
          variant="card"
          location={activeLocation}
          labels={{
            gis: dictionary.gisButtonLabel,
            yandex: dictionary.yandexButtonLabel,
            google: dictionary.googleButtonLabel,
          }}
        />

        <TrackedWhatsAppButton
          label={dictionary.whatsappButtonLabel}
          message={dictionary.whatsappMessage}
          source="ContactsSection"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-xs font-extrabold text-white shadow-sm shadow-emerald-950/10 transition-colors hover:bg-emerald-700 disabled:opacity-60"
        />
      </div>
    </div>
  );
}
