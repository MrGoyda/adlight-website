export interface ClientLogoItem {
  name: string;
  src: string;
  alt: string;
}

export const CLIENTS_SECTION_DICT = {
  heading: "Нам доверяют лидеры рынка в Астане",
  aiSummary:
    "Среди клиентов и партнёров рекламного агентства ADLight в Астане: Yandex Pro, Visa, DKC, Lunda, Reikartz Hotel, Green Leaf, Happy Day, Korean House, Mazaltov Man, Neuro Academy, Prosto Top, Wroom Autohouse, Dars, Alliance Française, Kazeximex, Neurodin, Positive Vibrations, Stumari, Archiprosto, Profdor, Disflexic Home School, LC, SF.",
} as const;

export const CLIENTS: ClientLogoItem[] = [
  { name: "Yandex Pro", src: "/images/clients/yandex-pro.png", alt: "Yandex Pro — клиент ADLight по наружной рекламе в Астане" },
  { name: "Visa", src: "/images/clients/visa.png", alt: "Visa — клиент рекламного агентства ADLight в Астане" },
  { name: "DKC", src: "/images/clients/dkc.png", alt: "DKC — партнёр ADLight в Астане" },
  { name: "Lunda", src: "/images/clients/lunda.png", alt: "Lunda — клиент ADLight по изготовлению вывесок в Астане" },
  { name: "Reikartz Hotel", src: "/images/clients/reikartz-hotel.png", alt: "Reikartz Hotel — отель, клиент ADLight в Астане" },
  { name: "Green Leaf", src: "/images/clients/green-leaf.png", alt: "Green Leaf — клиент ADLight по оформлению фасадов" },
  { name: "Happy Day", src: "/images/clients/happy-day.png", alt: "Happy Day — клиент ADLight" },
  { name: "Korean House", src: "/images/clients/korean-house.png", alt: "Korean House — ресторан, клиент ADLight в Астане" },
  { name: "Mazaltov Man", src: "/images/clients/mazaltov-man.png", alt: "Mazaltov Man — магазин мужской одежды, клиент ADLight" },
  { name: "Neuro Academy", src: "/images/clients/neuro-academy.png", alt: "Neuro Academy — образовательный центр, клиент ADLight" },
  { name: "Prosto Top", src: "/images/clients/prosto-top.png", alt: "Prosto Top — клиент ADLight" },
  { name: "Wroom Autohouse", src: "/images/clients/wroom-autohouse.png", alt: "Wroom Autohouse — автосалон, клиент ADLight в Астане" },
  { name: "Dars", src: "/images/clients/dars.png", alt: "Dars — клиент ADLight" },
  { name: "Alliance Francaise", src: "/images/clients/alliance-francaise.png", alt: "Alliance Française — культурный центр, клиент ADLight" },
  { name: "Kazeximex", src: "/images/clients/kazeximex.png", alt: "КазЭксиМекс — корпоративный клиент ADLight" },
  { name: "Neurodin", src: "/images/clients/neurodin.png", alt: "Нейродин — клиент ADLight" },
  { name: "Positive Vibrations", src: "/images/clients/positive-vibrations.png", alt: "Positive Vibrations — клиент ADLight" },
  { name: "Stumari", src: "/images/clients/stumari.png", alt: "Stumari — ресторан, клиент ADLight в Астане" },
  { name: "Archiprosto", src: "/images/clients/archiprosto.png", alt: "Архипросто — дизайн-студия, клиент ADLight" },
  { name: "Profdor", src: "/images/clients/profdor.png", alt: "Профдор — клиент ADLight" },
  { name: "Disflexic Home School", src: "/images/clients/disflexic-home-school.png", alt: "Disflexic Home School — учебный центр, клиент ADLight" },
  { name: "LC", src: "/images/clients/lc.png", alt: "LC — клиент ADLight" },
  { name: "SF", src: "/images/clients/sf.png", alt: "SF — клиент ADLight" },
];
