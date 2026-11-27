"use client";

import { useEffect, useRef, useState } from "react";
import { COMMON_CONTACTS_LOCATIONS } from "@/dictionaries/common";
import { HOME_CONTACTS_DICT } from "@/dictionaries/home";
import {
  type ContactLocation,
  type ContactsDictionary,
} from "@/lib/contactsSchema";
import { triggerHaptic } from "@/lib/haptics";
import { ContactsInfoCard } from "@/components/contacts/ContactsInfoCard";
import { ContactsMapFrame } from "@/components/contacts/ContactsMapFrame";

interface ContactsSectionProps {
  locations?: ContactLocation[];
  dictionary?: ContactsDictionary;
  showContactDetails?: boolean;
}

export default function ContactsSection({
  locations = COMMON_CONTACTS_LOCATIONS,
  dictionary = HOME_CONTACTS_DICT,
  showContactDetails = true,
}: ContactsSectionProps) {
  const [activeLocationId, setActiveLocationId] =
    useState<ContactLocation["id"]>(locations[0]?.id ?? "workshop");
  const [mapInteractive, setMapInteractive] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const currentRef = sectionRef.current;
    if (!currentRef) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsMapVisible(true);
            observer.unobserve(currentRef);
            break;
          }
        }
      },
      { rootMargin: "300px" }
    );

    observer.observe(currentRef);
    return () => observer.unobserve(currentRef);
  }, []);

  const activeLocation =
    locations.find((loc) => loc.id === activeLocationId) ?? locations[0];

  const handleSelectLocation = (id: ContactLocation["id"]) => {
    setActiveLocationId(id);
    setMapInteractive(false);
  };

  const handleActivateMap = () => {
    triggerHaptic("light");
    setMapInteractive(true);
  };

  return (
    <section
      ref={sectionRef}
      id="contacts"
      aria-labelledby="contacts-heading"
      className="relative overflow-hidden border-t border-slate-200 bg-slate-50 [contain:layout_paint] [content-visibility:auto] [contain-intrinsic-size:auto_880px] lg:h-[640px] lg:[contain-intrinsic-size:auto_640px]"
    >
      <div className="flex flex-col-reverse lg:block lg:h-full">
        {/* Карта Google Maps (на мобильном — под карточкой и полностью видна, на десктопе — фон на всю секцию) */}
        <ContactsMapFrame
          location={activeLocation}
          isMapVisible={isMapVisible}
          isInteractive={mapInteractive}
          activateLabel={dictionary.mapActivateLabel}
          loadingLabel={dictionary.mapLoadingLabel}
          onActivate={handleActivateMap}
          onDeactivate={() => setMapInteractive(false)}
        />

        {/* Контентная карточка */}
        <div className="relative z-20 px-4 py-8 lg:pointer-events-none lg:container lg:mx-auto lg:flex lg:h-full lg:items-center lg:justify-start lg:py-0">
          <div className="lg:pointer-events-auto">
            <ContactsInfoCard
              locations={locations}
              activeLocation={activeLocation}
              dictionary={dictionary}
              showContactDetails={showContactDetails}
              onSelectLocation={handleSelectLocation}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
