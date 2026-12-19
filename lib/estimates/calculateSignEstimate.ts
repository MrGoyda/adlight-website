import { EstimateItemType, InventoryUnit } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SITE_PRICES_NUMERIC } from "@/config/prices";

export type SignLetterType = keyof typeof SITE_PRICES_NUMERIC.letters;

export interface CalculateSignEstimateInput {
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
}

export interface SignEstimateResult {
  materialsCost: number;
  logisticsCost: number;
  aerialLiftCost: number;
  logisticsAndLiftCost: number;
  priceX25: number;
  priceX30: number;
  perCmRate: number | null;
  priceByHeight: number | null;
  recommendedAverage: number;
  items: CalculatedMaterialLine[];
  savedToLeadId?: string;
}

function roundToThousand(val: number): number {
  return Math.round(val / 1000) * 1000;
}

async function findMaterialPrice(
  keywords: string[],
  fallbackPricePerSheetOrUnit: number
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
  return { name: keywords[0], price: fallbackPricePerSheetOrUnit };
}

/**
 * Детерминированный серверный калькулятор смет вывесок ADLight.
 * Считает материалы по живым ценам SupplierPrice + логистику (Газель 8000/ч) + автовышку (40000 за 2ч + 15000/ч),
 * а также рыночный ориентир по высоте буквы из config/prices.ts.
 */
export async function calculateSignEstimate(
  input: CalculateSignEstimateInput
): Promise<SignEstimateResult> {
  const signType = input.signType || "volume_letters";
  const letterType: SignLetterType =
    input.letterType && input.letterType in SITE_PRICES_NUMERIC.letters
      ? input.letterType
      : "face-lit";

  const lettersCount = Math.max(1, Number(input.lettersCount) || 8);
  const letterHeightCm = Math.max(10, Number(input.letterHeightCm) || Number(input.signHeightCm) || 35);
  const depthCm = Math.max(3, Number(input.depthCm) || 6);

  const estimatedWidthCm =
    Number(input.signWidthCm) ||
    Math.round(lettersCount * letterHeightCm * 0.78);
  const estimatedHeightCm = Number(input.signHeightCm) || letterHeightCm;

  // Площадь лицевой/задней части с коэффициентом запаса 1.2 на раскрой (м²)
  const faceAreaM2 =
    signType === "lightbox"
      ? (estimatedWidthCm / 100) * (estimatedHeightCm / 100) * 1.15
      : lettersCount * Math.pow(letterHeightCm / 100, 2) * 0.65 * 1.2;

  // Площадь борта (м²): периметр букв * глубина * запас 1.15
  const perimeterM =
    signType === "lightbox"
      ? 2 * (estimatedWidthCm / 100 + estimatedHeightCm / 100)
      : lettersCount * (letterHeightCm / 100) * 3.4;
  const sideAreaM2 = perimeterM * (depthCm / 100) * 1.15;

  // Подтягиваем актуальные цены из SupplierPrice
  const [acrylicRef, bodyPvcRef, backPvcRef, ledRef, psuRef, profileRef] =
    await Promise.all([
      findMaterialPrice(
        input.faceMaterial
          ? [input.faceMaterial, "Акрил 3мм Белый", "Акрил 3мм"]
          : ["Акрил 3мм Белый", "Акрил 3мм"],
        22000
      ),
      findMaterialPrice(
        input.bodyMaterial
          ? [input.bodyMaterial, "ПВХ 3мм", "ПВХ 5мм"]
          : ["ПВХ 3мм", "ПВХ 5мм"],
        9500
      ),
      findMaterialPrice(
        input.backMaterial
          ? [input.backMaterial, "ПВХ 8мм", "ПВХ 5мм"]
          : ["ПВХ 8мм", "ПВХ 5мм"],
        18000
      ),
      findMaterialPrice(["Светодиод", "модуль", "5054"], 45),
      findMaterialPrice(["Блок питания", "12V", "100W"], 4500),
      findMaterialPrice(
        input.mountType === "metal_frame"
          ? ["Профильная труба", "Труба", "профиль"]
          : ["Алюминиевый профиль", "Профиль"],
        6500
      ),
    ]);

  // Стандартный лист акрила ~ 3.0 м² (1.23*2.45), лист ПВХ ~ 3.0 м² (1.22*2.44) или 6.25 м²
  const acrylicSheets = Math.max(0.25, Number((faceAreaM2 / 3.0).toFixed(2)));
  const bodySheets = Math.max(0.25, Number((sideAreaM2 / 3.0).toFixed(2)));
  const backSheets = Math.max(0.25, Number((faceAreaM2 / 3.0).toFixed(2)));

  // Светодиоды: ~ 70–90 шт на 1 м² засветки (для несветовых = 0)
  const isLit = letterType !== "non-lit";
  const ledCount = isLit ? Math.max(15, Math.ceil(faceAreaM2 * 85)) : 0;
  const psuCount = isLit ? Math.max(1, Math.ceil(ledCount / 100)) : 0;

  // Каркас (в метрах / профилях по 3м или 6м)
  const framePieces =
    input.mountType === "direct"
      ? 0
      : Math.max(1, Math.ceil((estimatedWidthCm / 100) * 2 / 3));

  // Расходники (краска Arton, клей Cosmofen, провода, крепёж)
  const consumablesCost = Math.round(
    3500 + lettersCount * 450 + (input.bodyColor ? 2500 : 0)
  );

  const items: CalculatedMaterialLine[] = [
    {
      name: `${acrylicRef.name} (лицо)`,
      quantity: acrylicSheets,
      unit: InventoryUnit.PIECE,
      unitPrice: acrylicRef.price,
      totalCost: Math.round(acrylicSheets * acrylicRef.price),
      supplierPriceId: acrylicRef.id,
    },
    {
      name: `${bodyPvcRef.name} (борт ${depthCm} см${input.bodyColor ? `, ${input.bodyColor}` : ""})`,
      quantity: bodySheets,
      unit: InventoryUnit.PIECE,
      unitPrice: bodyPvcRef.price,
      totalCost: Math.round(bodySheets * bodyPvcRef.price),
      supplierPriceId: bodyPvcRef.id,
    },
    {
      name: `${backPvcRef.name} (задник)`,
      quantity: backSheets,
      unit: InventoryUnit.PIECE,
      unitPrice: backPvcRef.price,
      totalCost: Math.round(backSheets * backPvcRef.price),
      supplierPriceId: backPvcRef.id,
    },
  ];

  if (isLit) {
    const ledUnitPrice = ledRef.price > 500 ? 60 : ledRef.price;
    const psuUnitPrice = psuRef.price < 1500 ? 4500 : psuRef.price;
    items.push(
      {
        name: `${ledRef.name} (подсветка)`,
        quantity: ledCount,
        unit: InventoryUnit.PIECE,
        unitPrice: ledUnitPrice,
        totalCost: Math.round(ledCount * ledUnitPrice),
        supplierPriceId: ledRef.id,
      },
      {
        name: `${psuRef.name} (питание)`,
        quantity: psuCount,
        unit: InventoryUnit.PIECE,
        unitPrice: psuUnitPrice,
        totalCost: Math.round(psuCount * psuUnitPrice),
        supplierPriceId: psuRef.id,
      }
    );
  }

  if (framePieces > 0) {
    items.push({
      name: `${profileRef.name} (каркас/крепление)`,
      quantity: framePieces,
      unit: InventoryUnit.PIECE,
      unitPrice: profileRef.price,
      totalCost: Math.round(framePieces * profileRef.price),
      supplierPriceId: profileRef.id,
    });
  }

  items.push({
    name: "Расходники (краска Arton, клей, кабель, крепёж)",
    quantity: 1,
    unit: InventoryUnit.PACK,
    unitPrice: consumablesCost,
    totalCost: consumablesCost,
  });

  const materialsCost = items.reduce((acc, item) => acc + item.totalCost, 0);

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

  const priceX25 = roundToThousand(materialsCost * 2.5 + logisticsAndLiftCost);
  const priceX30 = roundToThousand(materialsCost * 3.0 + logisticsAndLiftCost);

  // Рыночный ориентир по высоте буквы (если объёмные буквы)
  const perCmRate =
    signType === "volume_letters"
      ? SITE_PRICES_NUMERIC.letters[letterType]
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
              type: it.supplierPriceId
                ? EstimateItemType.MATERIAL_SUPPLIER
                : EstimateItemType.CUSTOM,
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
            text: `Сформирована смета через калькулятор: материалы ${materialsCost.toLocaleString("ru")} ₸, продажа ×2.5–3.0: ${priceX25.toLocaleString("ru")}–${priceX30.toLocaleString("ru")} ₸${priceByHeight ? `, по высоте букв: ${priceByHeight.toLocaleString("ru")} ₸` : ""}`,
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
    materialsCost,
    logisticsCost,
    aerialLiftCost,
    logisticsAndLiftCost,
    priceX25,
    priceX30,
    perCmRate,
    priceByHeight,
    recommendedAverage,
    items,
    savedToLeadId,
  };
}
