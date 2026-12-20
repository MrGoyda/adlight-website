import { EstimateItemType, InventoryUnit } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SITE_PRICES_NUMERIC } from "@/config/prices";

export type SignLetterType = keyof typeof SITE_PRICES_NUMERIC.letters;

export type SignEstimatePreset =
  | "standard_pvc"
  | "aluminum_pro"
  | "full_acrylic"
  | "back_lit"
  | "non_lit"
  | "lightbox";

export interface CalculateSignEstimateInput {
  preset?: SignEstimatePreset;
  signType?: "volume_letters" | "lightbox";
  letterType?: SignLetterType;
  lettersCount?: number;
  letterHeightCm?: number;
  signWidthCm?: number;
  signHeightCm?: number;
  depthCm?: number;
  faceMaterial?: string;
  bodyMaterial?: string;
  backMaterial?: string;
  bodyColor?: string;
  mountType?: "aluminum_profile" | "metal_frame" | "direct";
  includeCutting?: boolean;
  useGazelle?: boolean;
  gazelleHours?: number;
  aerialLiftHours?: number;
  leadId?: string;
  applyPriceToLead?: boolean;
  authorName?: string;
}

export interface CalculatedMaterialLine {
  name: string;
  quantity: number;
  unit: InventoryUnit;
  unitPrice: number;
  totalCost: number;
  supplierPriceId?: string;
  itemType?: EstimateItemType;
}

export interface SignEstimateResult {
  presetUsed: SignEstimatePreset;
  materialsCost: number;
  cuttingCost: number;
  baseProductionCost: number;
  logisticsCost: number;
  aerialLiftCost: number;
  logisticsAndLiftCost: number;
  priceX25: number;
  priceX30: number;
  perCmRate: number | null;
  priceByHeight: number | null;
  recommendedAverage: number;
  engineeringSummary: {
    letterAreaM2: number;
    faceSheets: number;
    bodySheets: number;
    backSheets: number;
    cuttingMeters: number;
    ledCount: number;
    totalWatts: number;
    requiredWattsWithReserve: number;
    psuSpec: string;
    wireMeters: number;
    railsCount: number;
  };
  items: CalculatedMaterialLine[];
  savedToLeadId?: string;
}

function roundToThousand(val: number): number {
  return Math.round(val / 1000) * 1000;
}

async function findMaterialPrice(
  keywords: string[],
  fallbackPrice: number
): Promise<{ id?: string; name: string; price: number }> {
  for (const kw of keywords) {
    const found = await prisma.supplierPrice.findFirst({
      where: {
        name: { contains: kw, mode: "insensitive" },
        isService: false,
      },
      orderBy: [{ isFavorite: "desc" }, { price: "asc" }],
      select: { id: true, name: true, price: true },
    });
    if (found && found.price > 0) {
      return { id: found.id, name: found.name, price: found.price };
    }
  }
  return { name: keywords[0], price: fallbackPrice };
}

function resolvePresetDefaults(input: CalculateSignEstimateInput): {
  preset: SignEstimatePreset;
  signType: "volume_letters" | "lightbox";
  letterType: SignLetterType;
  depthCm: number;
  faceKeywords: string[];
  bodyKeywords: string[];
  backKeywords: string[];
  mountType: "aluminum_profile" | "metal_frame" | "direct";
  needsPaint: boolean;
} {
  const preset: SignEstimatePreset =
    input.preset ||
    (input.signType === "lightbox"
      ? "lightbox"
      : input.letterType === "non-lit"
        ? "non_lit"
        : input.letterType === "full-lit"
          ? "full_acrylic"
          : input.letterType === "back-lit"
            ? "back_lit"
            : "standard_pvc");

  switch (preset) {
    case "aluminum_pro":
      return {
        preset,
        signType: "volume_letters",
        letterType: input.letterType || "face-lit",
        depthCm: input.depthCm || 7,
        faceKeywords: [input.faceMaterial || "Акрил 3мм Белый", "Акрил 3мм"],
        bodyKeywords: [input.bodyMaterial || "Алюминиевый борт", "Алюминий", "ПВХ 3мм"],
        backKeywords: [input.backMaterial || "ПВХ 8мм", "ПВХ 5мм"],
        mountType: input.mountType || "metal_frame",
        needsPaint: Boolean(input.bodyColor),
      };
    case "full_acrylic":
      return {
        preset,
        signType: "volume_letters",
        letterType: input.letterType || "full-lit",
        depthCm: input.depthCm || 6,
        faceKeywords: [input.faceMaterial || "Акрил 3мм Белый", "Акрил 3мм"],
        bodyKeywords: [input.bodyMaterial || "Акрил 3мм Белый", "Акрил 3мм"],
        backKeywords: [input.backMaterial || "ПВХ 8мм", "ПВХ 5мм"],
        mountType: input.mountType || "aluminum_profile",
        needsPaint: false,
      };
    case "back_lit":
      return {
        preset,
        signType: "volume_letters",
        letterType: input.letterType || "back-lit",
        depthCm: input.depthCm || 5,
        faceKeywords: [input.faceMaterial || "ПВХ 8мм", "Акрил 3мм"],
        bodyKeywords: [input.bodyMaterial || "ПВХ 3мм", "ПВХ 5мм"],
        backKeywords: [input.backMaterial || "Акрил 4 мм Прозрачный", "Акрил 3мм"],
        mountType: input.mountType || "direct",
        needsPaint: true,
      };
    case "non_lit":
      return {
        preset,
        signType: "volume_letters",
        letterType: "non-lit",
        depthCm: input.depthCm || 5,
        faceKeywords: [input.faceMaterial || "Акрил 3мм", "ПВХ 5мм"],
        bodyKeywords: [input.bodyMaterial || "ПВХ 3мм", "ПВХ 5мм"],
        backKeywords: [input.backMaterial || "ПВХ 5мм", "ПВХ 8мм"],
        mountType: input.mountType || "aluminum_profile",
        needsPaint: true,
      };
    case "lightbox":
      return {
        preset,
        signType: "lightbox",
        letterType: "face-lit",
        depthCm: input.depthCm || 10,
        faceKeywords: [input.faceMaterial || "Акрил 3мм Белый", "Акрил 3мм"],
        bodyKeywords: [input.bodyMaterial || "ПВХ 5мм", "Алюмокомпозит"],
        backKeywords: [input.backMaterial || "ПВХ 8мм", "ПВХ 5мм"],
        mountType: input.mountType || "metal_frame",
        needsPaint: Boolean(input.bodyColor),
      };
    case "standard_pvc":
    default:
      return {
        preset: "standard_pvc",
        signType: input.signType || "volume_letters",
        letterType: input.letterType || "face-lit",
        depthCm: input.depthCm || 6,
        faceKeywords: [input.faceMaterial || "Акрил 3мм Белый", "Акрил 3мм"],
        bodyKeywords: [input.bodyMaterial || "ПВХ 3мм", "ПВХ 5мм"],
        backKeywords: [input.backMaterial || "ПВХ 8мм", "ПВХ 5мм"],
        mountType: input.mountType || "aluminum_profile",
        needsPaint: true,
      };
  }
}

/**
 * Инженерный серверный калькулятор смет вывесок ADLight.
 * Учитывает: раскрой листовых с запасом +25%, резку ЧПУ/лазер, диоды по площади,
 * блок питания с запасом +30%, ШВВП, клей, краску Arton, рельсы на каркас,
 * мелкие расходники, логистику (Газель 8000/ч) и автовышку (40000 за 2ч + 15000/ч).
 */
export async function calculateSignEstimate(
  input: CalculateSignEstimateInput
): Promise<SignEstimateResult> {
  const cfg = resolvePresetDefaults(input);
  const lettersCount = Math.max(1, Number(input.lettersCount) || 8);
  const letterHeightCm = Math.max(
    10,
    Number(input.letterHeightCm) || Number(input.signHeightCm) || 35
  );
  const depthCm = Math.max(3, cfg.depthCm);

  const estimatedWidthCm =
    Number(input.signWidthCm) || Math.round(lettersCount * letterHeightCm * 0.78);
  const estimatedHeightCm = Number(input.signHeightCm) || letterHeightCm;

  // Геометрия вывески
  const letterAreaM2 =
    cfg.signType === "lightbox"
      ? Number(((estimatedWidthCm / 100) * (estimatedHeightCm / 100)).toFixed(2))
      : Number((lettersCount * Math.pow(letterHeightCm / 100, 2) * 0.65).toFixed(2));

  // Листовые материалы считаем от площади букв с запасом 25% на раскрой
  const faceAreaWithWasteM2 = letterAreaM2 * 1.25;
  const backAreaWithWasteM2 = letterAreaM2 * 1.25;

  const perimeterM =
    cfg.signType === "lightbox"
      ? 2 * (estimatedWidthCm / 100 + estimatedHeightCm / 100)
      : lettersCount * (letterHeightCm / 100) * 3.4;

  // Борт: периметр * глубина + 20% запас
  const sideAreaWithWasteM2 = perimeterM * (depthCm / 100) * 1.2;

  // Погонаж резки ЧПУ/лазер (контур лица + контур задника)
  const cuttingMeters = Math.ceil(
    cfg.signType === "lightbox" ? perimeterM * 2 : perimeterM * 2
  );

  // Цены из базы SupplierPrice
  const [acrylicRef, bodyRef, backRef, ledRef, psuRef, wireRef, glueRef, paintRef, profileRef] =
    await Promise.all([
      findMaterialPrice(cfg.faceKeywords, 22000),
      findMaterialPrice(cfg.bodyKeywords, 9500),
      findMaterialPrice(cfg.backKeywords, 18000),
      findMaterialPrice(["Светодиод", "модуль", "5054"], 45),
      findMaterialPrice(["Блок питания", "12V", "200W", "100W"], 5500),
      findMaterialPrice(["ШВВП", "провод", "кабель"], 180),
      findMaterialPrice(["Дихлорэтан", "MITREAPEL", "Клей 2-компонентный", "Клей"], 1900),
      findMaterialPrice(["АРТОН / 901", "АРТОН", "краска"], 4250),
      findMaterialPrice(
        cfg.mountType === "metal_frame"
          ? ["Профильная труба", "Труба", "профиль"]
          : ["Алюминиевый профиль", "Профиль"],
        6500
      ),
    ]);

  // Листы (стандарт 3.0 м² = 1.23*2.45м)
  const faceSheets = Math.max(0.25, Number((faceAreaWithWasteM2 / 3.0).toFixed(2)));
  const bodySheets = Math.max(0.25, Number((sideAreaWithWasteM2 / 3.0).toFixed(2)));
  const backSheets = Math.max(0.25, Number((backAreaWithWasteM2 / 3.0).toFixed(2)));

  // Светотехника
  const isLit = cfg.letterType !== "non-lit";
  const ledCount = isLit ? Math.max(15, Math.ceil(letterAreaM2 * 85)) : 0;
  const totalWatts = Number((ledCount * 0.72).toFixed(1));
  const requiredWattsWithReserve = Math.ceil(totalWatts * 1.3); // +30% запас по блоку питания
  const psuCapacity = requiredWattsWithReserve > 200 ? 300 : 200;
  const psuCount = isLit ? Math.max(1, Math.ceil(requiredWattsWithReserve / psuCapacity)) : 0;
  const psuSpec = isLit ? `${psuCount} шт × ${psuCapacity}W (запас +30%)` : "Не требуется";

  // Провод ШВВП (м): 2 линии по ширине вывески + перемычки между буквами + 5м запас
  const wireMeters = isLit
    ? Math.ceil((estimatedWidthCm / 100) * 2 + lettersCount * 0.4 + 5)
    : 0;

  // Клей и краска
  const glueCount = Math.max(1, Math.ceil(perimeterM / 14));
  const paintCans = cfg.needsPaint ? Math.max(1, Math.ceil(sideAreaWithWasteM2 / 1.5)) : 0;

  // Рельсы на каркас: верхняя + нижняя рельса по ширине + 10% на перемычки (хлысты по 3м)
  const railsMeters = (estimatedWidthCm / 100) * 2 * 1.1;
  const railsCount = cfg.mountType === "direct" ? 0 : Math.max(1, Math.ceil(railsMeters / 3));

  // Мелкие расходники (саморезы, клеммники, термоусадка, стяжки, герметик)
  const smallConsumablesCost = Math.round(2500 + lettersCount * 350);

  // Резка ЧПУ / лазер
  const includeCutting = input.includeCutting !== false;
  const cuttingCost = includeCutting ? Math.max(3000, Math.round(cuttingMeters * 350)) : 0;

  const items: CalculatedMaterialLine[] = [
    {
      name: `${acrylicRef.name} (лицо, запас +25%)`,
      quantity: faceSheets,
      unit: InventoryUnit.PIECE,
      unitPrice: acrylicRef.price,
      totalCost: Math.round(faceSheets * acrylicRef.price),
      supplierPriceId: acrylicRef.id,
      itemType: EstimateItemType.MATERIAL_SUPPLIER,
    },
    {
      name: `${bodyRef.name} (борт ${depthCm} см${input.bodyColor ? `, ${input.bodyColor}` : ""}, запас +20%)`,
      quantity: bodySheets,
      unit: InventoryUnit.PIECE,
      unitPrice: bodyRef.price,
      totalCost: Math.round(bodySheets * bodyRef.price),
      supplierPriceId: bodyRef.id,
      itemType: EstimateItemType.MATERIAL_SUPPLIER,
    },
    {
      name: `${backRef.name} (задник, запас +25%)`,
      quantity: backSheets,
      unit: InventoryUnit.PIECE,
      unitPrice: backRef.price,
      totalCost: Math.round(backSheets * backRef.price),
      supplierPriceId: backRef.id,
      itemType: EstimateItemType.MATERIAL_SUPPLIER,
    },
  ];

  if (isLit) {
    const ledUnitPrice = ledRef.price > 500 ? 60 : ledRef.price;
    const psuUnitPrice = psuRef.price < 1500 ? 5500 : psuRef.price;
    const wireUnitPrice = wireRef.price > 1000 ? 180 : wireRef.price;

    items.push(
      {
        name: `${ledRef.name} (${ledCount} шт, ~${totalWatts} Вт)`,
        quantity: ledCount,
        unit: InventoryUnit.PIECE,
        unitPrice: ledUnitPrice,
        totalCost: Math.round(ledCount * ledUnitPrice),
        supplierPriceId: ledRef.id,
        itemType: EstimateItemType.MATERIAL_SUPPLIER,
      },
      {
        name: `Трансформатор / БП 12V (${psuCapacity}W, запас +30%)`,
        quantity: psuCount,
        unit: InventoryUnit.PIECE,
        unitPrice: psuUnitPrice,
        totalCost: Math.round(psuCount * psuUnitPrice),
        supplierPriceId: psuRef.id,
        itemType: EstimateItemType.MATERIAL_SUPPLIER,
      },
      {
        name: "Провод ШВВП 2×0.75 (коммутация и вывод)",
        quantity: wireMeters,
        unit: InventoryUnit.RUNNING_METER,
        unitPrice: wireUnitPrice,
        totalCost: Math.round(wireMeters * wireUnitPrice),
        supplierPriceId: wireRef.id,
        itemType: EstimateItemType.MATERIAL_SUPPLIER,
      }
    );
  }

  items.push({
    name: `${glueRef.name} (клей для сборки)`,
    quantity: glueCount,
    unit: InventoryUnit.PIECE,
    unitPrice: glueRef.price,
    totalCost: Math.round(glueCount * glueRef.price),
    supplierPriceId: glueRef.id,
    itemType: EstimateItemType.MATERIAL_SUPPLIER,
  });

  if (paintCans > 0) {
    items.push({
      name: `${paintRef.name} (покраска борта/каркаса)`,
      quantity: paintCans,
      unit: InventoryUnit.PIECE,
      unitPrice: paintRef.price,
      totalCost: Math.round(paintCans * paintRef.price),
      supplierPriceId: paintRef.id,
      itemType: EstimateItemType.MATERIAL_SUPPLIER,
    });
  }

  if (railsCount > 0) {
    items.push({
      name: `${profileRef.name} (рельсы на каркас, хлыст 3м)`,
      quantity: railsCount,
      unit: InventoryUnit.PIECE,
      unitPrice: profileRef.price,
      totalCost: Math.round(railsCount * profileRef.price),
      supplierPriceId: profileRef.id,
      itemType: EstimateItemType.MATERIAL_SUPPLIER,
    });
  }

  items.push({
    name: "Мелкие расходники (саморезы, стяжки, клеммники, герметик)",
    quantity: 1,
    unit: InventoryUnit.PACK,
    unitPrice: smallConsumablesCost,
    totalCost: smallConsumablesCost,
    itemType: EstimateItemType.CUSTOM,
  });

  if (cuttingCost > 0) {
    items.push({
      name: `Резка / фрезеровка материалов (${cuttingMeters} м.п.)`,
      quantity: cuttingMeters,
      unit: InventoryUnit.RUNNING_METER,
      unitPrice: Math.round(cuttingCost / cuttingMeters),
      totalCost: cuttingCost,
      itemType: EstimateItemType.ASSEMBLY,
    });
  }

  const materialsCost = items
    .filter((i) => i.itemType !== EstimateItemType.ASSEMBLY)
    .reduce((acc, item) => acc + item.totalCost, 0);
  const baseProductionCost = materialsCost + cuttingCost;

  // Логистика: Газель 8 000 ₸/час (или 0 на своей машине)
  const useGazelle = input.useGazelle !== false;
  const gazelleHours = useGazelle ? Math.max(1, Number(input.gazelleHours) || 1) : 0;
  const logisticsCost = gazelleHours * 8000;

  // Автовышка: 40 000 ₸ за первые 2 часа + 15 000 ₸ за каждый дополнительный час
  const aerialHours = Math.max(0, Number(input.aerialLiftHours) || 0);
  const aerialLiftCost =
    aerialHours > 0
      ? 40000 + Math.max(0, Math.ceil(aerialHours) - 2) * 15000
      : 0;

  const logisticsAndLiftCost = logisticsCost + aerialLiftCost;

  const priceX25 = roundToThousand(baseProductionCost * 2.5 + logisticsAndLiftCost);
  const priceX30 = roundToThousand(baseProductionCost * 3.0 + logisticsAndLiftCost);

  const perCmRate =
    cfg.signType === "volume_letters"
      ? SITE_PRICES_NUMERIC.letters[cfg.letterType]
      : null;
  const priceByHeight =
    perCmRate && input.lettersCount && input.letterHeightCm
      ? roundToThousand(
          lettersCount * letterHeightCm * perCmRate + logisticsAndLiftCost
        )
      : null;

  const midMaterialsPrice = (priceX25 + priceX30) / 2;
  const recommendedAverage = priceByHeight
    ? roundToThousand((midMaterialsPrice + priceByHeight) / 2)
    : roundToThousand(midMaterialsPrice);

  let savedToLeadId: string | undefined;
  if (input.leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: input.leadId },
      select: { id: true },
    });

    if (lead) {
      await prisma.$transaction(async (tx) => {
        const estimate = await tx.leadEstimate.upsert({
          where: { leadId: lead.id },
          create: { leadId: lead.id },
          update: {},
        });

        await tx.estimateItem.deleteMany({
          where: { estimateId: estimate.id },
        });

        await tx.estimateItem.createMany({
          data: [
            ...items.map((it) => ({
              estimateId: estimate.id,
              type: it.itemType || EstimateItemType.MATERIAL_SUPPLIER,
              name: it.name,
              quantity: it.quantity,
              unit: it.unit,
              costPrice: it.unitPrice,
              sellPrice: Math.round(it.unitPrice * 2.75),
              supplierPriceId: it.supplierPriceId,
            })),
            ...(logisticsCost > 0
              ? [
                  {
                    estimateId: estimate.id,
                    type: EstimateItemType.LOGISTICS,
                    name: `Логистика (Газель, ${gazelleHours} ч)`,
                    quantity: gazelleHours,
                    unit: InventoryUnit.PIECE,
                    costPrice: 8000,
                    sellPrice: 8000,
                  },
                ]
              : []),
            ...(aerialLiftCost > 0
              ? [
                  {
                    estimateId: estimate.id,
                    type: EstimateItemType.EQUIPMENT,
                    name: `Автовышка (${aerialHours} ч)`,
                    quantity: 1,
                    unit: InventoryUnit.PIECE,
                    costPrice: aerialLiftCost,
                    sellPrice: aerialLiftCost,
                  },
                ]
              : []),
          ],
        });

        if (input.applyPriceToLead) {
          await tx.lead.update({
            where: { id: lead.id },
            data: { offeredPrice: recommendedAverage },
          });
        }

        await tx.leadActivity.create({
          data: {
            leadId: lead.id,
            text: `Инженерная смета (${cfg.preset}): материалы + резка ${baseProductionCost.toLocaleString("ru")} ₸, продажа ×2.5–3.0: ${priceX25.toLocaleString("ru")}–${priceX30.toLocaleString("ru")} ₸${priceByHeight ? `, по высоте букв: ${priceByHeight.toLocaleString("ru")} ₸` : ""}`,
            author: input.authorName || "Telegram AI",
            type: "NOTE",
          },
        });
      });

      savedToLeadId = lead.id;
      revalidatePath(`/admin/leads/${lead.id}`);
      revalidatePath("/admin/leads");
    }
  }

  return {
    presetUsed: cfg.preset,
    materialsCost,
    cuttingCost,
    baseProductionCost,
    logisticsCost,
    aerialLiftCost,
    logisticsAndLiftCost,
    priceX25,
    priceX30,
    perCmRate,
    priceByHeight,
    recommendedAverage,
    engineeringSummary: {
      letterAreaM2,
      faceSheets,
      bodySheets,
      backSheets,
      cuttingMeters,
      ledCount,
      totalWatts,
      requiredWattsWithReserve,
      psuSpec,
      wireMeters,
      railsCount,
    },
    items,
    savedToLeadId,
  };
}
