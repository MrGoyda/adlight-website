"use server";

import { prisma } from "@/lib/prisma";
import { InventoryUnit, UserRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { WarehouseItemData } from "./_types/warehouseTypes";
import { invalidateSupplierPricesCache } from "@/lib/cachedQueries";
import { requireActiveUser, requireUserWithRole } from "@/lib/currentUser";

// Zod схемы валидации для безопасности API
const WarehouseItemSchema = z.object({
  name: z.string().min(2, "Название должно быть не менее 2 символов"),
  category: z.string().min(2, "Категория должна быть заполнена"),
  quantity: z.number().min(0, "Количество не может быть отрицательным"),
  unit: z.nativeEnum(InventoryUnit),
  price: z.number().nonnegative("Себестоимость не может быть отрицательной"),
  location: z.string().nullable().optional(),
  minStock: z.number().nonnegative("Порог остатка не может быть отрицательным"),
});

const AdjustStockSchema = z.object({
  id: z.string().uuid(),
  quantityChange: z.number().refine((val) => val !== 0, "Изменение не может быть нулевым"),
  description: z.string().min(2, "Укажите причину операции"),
  leadId: z.string().uuid().nullable().optional(),
});

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

// ================= 1. СКЛАДСКИЕ ОСТАТКИ (Warehouse Items) =================

export async function getWarehouseItems(): Promise<{
  success: boolean;
  data?: WarehouseItemData[];
  error?: string;
}> {
  try {
    await requireActiveUser();
    const items = await prisma.warehouseItem.findMany({
      orderBy: { name: "asc" },
    });
    return {
      success: true,
      data: items.map((i) => ({
        ...i,
        createdAt: i.createdAt.toISOString(),
        updatedAt: i.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("Failed to get warehouse items:", error);
    return { success: false, error: "Не удалось загрузить остатки склада" };
  }
}

export async function createWarehouseItem(rawData: {
  name: string;
  category: string;
  quantity: number;
  unit: InventoryUnit;
  price: number;
  location?: string | null;
  minStock: number;
}) {
  try {
    await requireActiveUser();
    const data = WarehouseItemSchema.parse(rawData);

    const newItem = await prisma.$transaction(async (tx) => {
      const item = await tx.warehouseItem.create({
        data: {
          name: data.name.trim(),
          category: data.category.trim(),
          quantity: data.quantity,
          unit: data.unit,
          price: data.price,
          location: data.location?.trim() || null,
          minStock: data.minStock || 0,
        },
      });

      // Создаем транзакцию начального оприходования
      if (data.quantity > 0) {
        await tx.warehouseTransaction.create({
          data: {
            itemId: item.id,
            quantityChanged: data.quantity,
            description: "Начальное оприходование при создании карточки",
          },
        });
      }

      return item;
    });

    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true, data: newItem };
  } catch (error: unknown) {
    console.error("Failed to create warehouse item:", error);
    const msg = getErrorMessage(error, "Не удалось добавить материал на склад");
    if (typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002") {
      return { error: "Материал с таким названием уже существует на складе" };
    }
    return { error: msg };
  }
}

/**
 * Единое создание / обновление карточки материала со склада
 * с одновременной синхронизацией в прайс-лист поставщика (SupplierPrice)
 */
export async function saveWarehouseMaterialUnified(payload: {
  id?: string;
  name: string;
  supplier: string;
  price: number;
  unit: InventoryUnit;
  category?: string | null;
  subcategory?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  sourceUrl?: string | null;
  isService?: boolean;
  supplierId?: string | null;
  quantity?: number;
  location?: string | null;
  minStock?: number;
}) {
  try {
    await requireActiveUser();
    const trimmedName = payload.name.trim();
    if (!trimmedName) {
      return { error: "Укажите наименование материала" };
    }

    const price = Number(payload.price) || 0;
    const qty = Math.max(0, Number(payload.quantity) || 0);
    const minStock = Math.max(0, Number(payload.minStock) || 0);
    const category = payload.category?.trim() || "Листовые материалы";
    const location = payload.location?.trim() || null;

    const result = await prisma.$transaction(async (tx) => {
      let warehouseItem = null;

      // 1. Поиск существующего складского элемента по id
      if (payload.id) {
        const existingById = await tx.warehouseItem.findUnique({
          where: { id: payload.id },
        });

        if (existingById) {
          warehouseItem = await tx.warehouseItem.update({
            where: { id: payload.id },
            data: {
              name: trimmedName,
              category,
              unit: payload.unit,
              price,
              location,
              minStock,
            },
          });
        }
      }

      // 2. Если не найден по id, ищем по имени (уникальное поле в WarehouseItem)
      if (!warehouseItem) {
        const existingByName = await tx.warehouseItem.findUnique({
          where: { name: trimmedName },
        });

        if (existingByName) {
          warehouseItem = await tx.warehouseItem.update({
            where: { id: existingByName.id },
            data: {
              category,
              unit: payload.unit,
              price,
              location,
              minStock,
            },
          });
        } else {
          // Создаем новый складской элемент
          warehouseItem = await tx.warehouseItem.create({
            data: {
              name: trimmedName,
              category,
              quantity: qty,
              unit: payload.unit,
              price,
              location,
              minStock,
            },
          });

          // Фиксируем транзакцию начального оприходования, если остаток > 0
          if (qty > 0) {
            await tx.warehouseTransaction.create({
              data: {
                itemId: warehouseItem.id,
                quantityChanged: qty,
                description: payload.supplier?.trim()
                  ? `Начальное оприходование (Поставщик: ${payload.supplier.trim()})`
                  : "Начальное оприходование при создании карточки",
              },
            });
          }
        }
      }

      // 3. Синхронизируем карточку в каталоге поставщиков (SupplierPrice)
      const supplierName = payload.supplier?.trim();
      if (supplierName) {
        const existingSp = await tx.supplierPrice.findFirst({
          where: { name: trimmedName },
        });

        if (existingSp) {
          await tx.supplierPrice.update({
            where: { id: existingSp.id },
            data: {
              supplier: supplierName,
              supplierId: payload.supplierId || null,
              price,
              unit: payload.unit,
              category: payload.category?.trim() || null,
              subcategory: payload.subcategory?.trim() || null,
              imageUrl: payload.imageUrl?.trim() || null,
              description: payload.description?.trim() || null,
              sourceUrl: payload.sourceUrl?.trim() || null,
              isService: Boolean(payload.isService),
            },
          });
        } else {
          await tx.supplierPrice.create({
            data: {
              name: trimmedName,
              supplier: supplierName,
              supplierId: payload.supplierId || null,
              price,
              unit: payload.unit,
              category: payload.category?.trim() || null,
              subcategory: payload.subcategory?.trim() || null,
              imageUrl: payload.imageUrl?.trim() || null,
              description: payload.description?.trim() || null,
              sourceUrl: payload.sourceUrl?.trim() || null,
              isService: Boolean(payload.isService),
            },
          });
        }
      }

      return warehouseItem;
    });

    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/pricing");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true, data: result };
  } catch (error: unknown) {
    console.error("Failed to save warehouse material unified:", error);
    return { error: getErrorMessage(error, "Не удалось сохранить материал") };
  }
}

export async function updateWarehouseItem(
  id: string,
  rawData: {
    name: string;
    category: string;
    unit: InventoryUnit;
    price: number;
    location?: string | null;
    minStock: number;
  }
) {
  try {
    await requireActiveUser();
    const data = WarehouseItemSchema.omit({ quantity: true }).parse(rawData);

    const updated = await prisma.warehouseItem.update({
      where: { id },
      data: {
        name: data.name.trim(),
        category: data.category.trim(),
        unit: data.unit,
        price: data.price,
        location: data.location?.trim() || null,
        minStock: data.minStock || 0,
      },
    });

    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true, data: updated };
  } catch (error: unknown) {
    console.error("Failed to update warehouse item:", error);
    return { error: getErrorMessage(error, "Не удалось обновить карточку товара") };
  }
}

export async function adjustWarehouseStock(
  id: string,
  quantityChange: number,
  description: string,
  leadId?: string | null
) {
  try {
    await requireActiveUser();
    const validated = AdjustStockSchema.parse({
      id,
      quantityChange,
      description: description.trim(),
      leadId: leadId || null,
    });

    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.warehouseItem.findUnique({ where: { id: validated.id } });
      if (!item) throw new Error("Товар не найден на складе");

      const newQty = item.quantity + validated.quantityChange;

      // Защита от ухода остатков на складе в минус при ручных списаниях
      if (newQty < 0) {
        throw new Error(
          `Недостаточно остатка на складе. В наличии: ${item.quantity}, попытка списать: ${Math.abs(validated.quantityChange)}`
        );
      }

      const updated = await tx.warehouseItem.update({
        where: { id: validated.id },
        data: { quantity: newQty },
      });

      await tx.warehouseTransaction.create({
        data: {
          itemId: validated.id,
          quantityChanged: validated.quantityChange,
          description: validated.description,
          leadId: validated.leadId,
        },
      });

      return updated;
    });

    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true, data: result };
  } catch (error: unknown) {
    console.error("Failed to adjust warehouse stock:", error);
    return { error: getErrorMessage(error, "Не удалось изменить количество товара") };
  }
}

export async function deleteWarehouseItem(id: string) {
  try {
    await requireUserWithRole([UserRole.SUPERADMIN, UserRole.ADMIN]);
    await prisma.warehouseItem.delete({
      where: { id },
    });
    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true };
  } catch (error: unknown) {
    console.error("Failed to delete warehouse item:", error);
    return { error: getErrorMessage(error, "Не удалось удалить материал со склада") };
  }
}

// ================= 2. ОПРИХОДОВАНИЕ ИЗ ПРАЙСА ПОСТАВЩИКА =================

export async function intakeFromSupplierPrice(data: {
  supplierPriceId: string;
  quantity: number;
  location?: string | null;
  notes?: string;
}) {
  try {
    await requireActiveUser();
    if (data.quantity <= 0) {
      return { error: "Количество для оприходования должно быть больше 0" };
    }

    const supplierPrice = await prisma.supplierPrice.findUnique({
      where: { id: data.supplierPriceId },
    });

    if (!supplierPrice) {
      return { error: "Товар из прайса поставщика не найден" };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Ищем, есть ли уже товар с таким названием на складе
      const existingItem = await tx.warehouseItem.findUnique({
        where: { name: supplierPrice.name },
      });

      let targetItem;

      if (existingItem) {
        // Увеличиваем остаток и обновляем себестоимость по накладной
        targetItem = await tx.warehouseItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: existingItem.quantity + data.quantity,
            price: supplierPrice.price, // обновляем цену на актуальную
            location: data.location?.trim() || existingItem.location,
          },
        });
      } else {
        // Создаем новую складскую позицию
        targetItem = await tx.warehouseItem.create({
          data: {
            name: supplierPrice.name,
            category: supplierPrice.category || "Материалы поставщиков",
            quantity: data.quantity,
            unit: supplierPrice.unit,
            price: supplierPrice.price,
            location: data.location?.trim() || null,
            minStock: 0,
          },
        });
      }

      // Фиксируем транзакцию поступления
      await tx.warehouseTransaction.create({
        data: {
          itemId: targetItem.id,
          quantityChanged: data.quantity,
          description: `Поставка от поставщика "${supplierPrice.supplier}" (${data.notes?.trim() || "Оприходование по накладной"})`,
        },
      });

      return targetItem;
    });

    invalidateSupplierPricesCache();
    revalidatePath("/admin/warehouse");
    revalidatePath("/admin/calculator");
    revalidatePath("/admin/leads");
    return { success: true, data: result };
  } catch (error: unknown) {
    console.error("Failed to intake from supplier price:", error);
    return { error: getErrorMessage(error, "Не удалось оприходовать материал от поставщика") };
  }
}

// ================= 3. ЖУРНАЛ ОПЕРАЦИЙ (Transactions) =================

export async function getWarehouseTransactions(take = 200) {
  try {
    await requireActiveUser();
    const logs = await prisma.warehouseTransaction.findMany({
      include: {
        item: {
          select: {
            id: true,
            name: true,
            unit: true,
            category: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take,
    });
    return {
      success: true,
      data: logs.map((log) => ({
        ...log,
        createdAt: log.createdAt.toISOString(),
      })),
    };
  } catch (error: unknown) {
    console.error("Failed to get warehouse transactions:", error);
    return { error: "Не удалось загрузить историю транзакций склада" };
  }
}
