'use server'
import { prisma } from "@/src/lib/prisma";
import { randomUUID } from "node:crypto";
import { makeNotification } from "../notifications/makePush";

interface ProductInput {
  id?: string; // usado apenas no editar
  name: string;
  barcode?: string;
  category?: string;
  unit: string;
  description?: string;
  quantity: number;
  warehouse: number;
  quantityAlert?: number;
  unitsPerBox?: number;
  expirationDate?: string;
  image?: string;
  purchasePrice: number;
  prices: { id?: string; quantity: number; price: number }[];
  supplier: {
    id?: string; // para edição
    name: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  organizationId: string;
}

/**
 * Cadastrar novo produto
 */
export const cadastrarProduct = async (data: ProductInput) => {
  if (!data.organizationId)
    throw new Error("Organização não informada.");

  const result = await prisma.stock.create({
    data: {
      name: data.name,
      barcode: data.barcode || randomUUID(),
      category: data.category || null,
      unit: data.unit,
      quantity: data.quantity,
      warehouse: data.warehouse,
      description: data.description,
      quantityAlert: data.quantityAlert || 0,
      unitsPerBox: data.unitsPerBox || 0,
      expirationDate: data.expirationDate ? new Date(data.expirationDate) : null,
      image: data.image || null,
      purchasePrice: data.purchasePrice,

      // Conecta o stock à Organization existente
      Organization: {
        connect: {
          id: data.organizationId,
        },
      },

      supplier: {
        create: {
          name: data.supplier.name,
          email: data.supplier.email || null,
          phone: data.supplier.phone || null,
          address: data.supplier.address || null,
        },
      },

      prices: {
        create: data.prices.map(p => ({
          quantity: p.quantity,
          price: p.price,
        })),
      },
    },
    include: {
      supplier: true,
      prices: true,
    },
  });

  return result;
};

/**
 * Editar produto existente
 */
export const editarProduct = async (data: ProductInput) => {
  if (!data.id) throw new Error("ID do produto é obrigatório para edição.");

  const result = await prisma.stock.update({
    where: { id: data.id },
    data: {
      name: data.name,
      barcode: data.barcode || randomUUID(),
      category: data.category || null,
      unit: data.unit,
      quantity: data.quantity,
      warehouse: data.warehouse,
      quantityAlert: data.quantityAlert || 0,
      unitsPerBox: data.unitsPerBox || 0,
      expirationDate: data.expirationDate ? new Date(data.expirationDate) : null,
      image: data.image || null,
      purchasePrice: data.purchasePrice,

      supplier: {
        update: {
          name: data.supplier.name,
          email: data.supplier.email || null,
          phone: data.supplier.phone || null,
          address: data.supplier.address || null,
        },
      },

      // Remove preços antigos e recria
      prices: {
        deleteMany: {},
        create: data.prices.map(p => ({
          quantity: p.quantity,
          price: p.price,
        })),
      },
    },
    include: {
      supplier: true,
      prices: true,
    },
  });

  try {
    await makeNotification(
      `Produto atualizado`,
      `As informações do produto "${result.name}" foram atualizadas com sucesso.`,
      "info"
    );
  } catch (error) {
    console.error("Falha ao criar notificação:", error);
  }

  return result;
};

/**
 * Deletar produto
 */
export const deleteProduct = async (id: string) => {
  if (!id) throw new Error("ID do produto é obrigatório para exclusão.");

  await prisma.card.deleteMany({ where: { stockId: id } });

  const result = await prisma.stock.delete({ where: { id } });

  fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/notify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Produto deletado",
      message: `O produto "${result.name}" foi deletado com sucesso.`,
      type: "info",
    }),
  }).catch(err => console.error("Falha ao criar notificação:", err));

  return result;
};

export const setPromtDescription = async ({prompt, id}:{prompt: string, id: string}) => {
  if (!prompt) throw new Error("Informe o prompt para melhor as respontas aos clientes");

  const res = await prisma.stock.update({
    where: { id },
    data: {
      iaInscritonsPrompt: prompt
    }
  });

  const link = `https://hellena-tags.vercel.app/${res.id}`

  return { link };
};
