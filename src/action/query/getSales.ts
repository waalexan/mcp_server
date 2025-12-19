'use server';

import { prisma } from "@/src/lib/prisma";

export const getSaleByID = async (id: string, organizationId: string) => {
  const products = await prisma.sales.findMany({
    orderBy: { createdAt: 'desc' },
    where: { AND:{reportId: id} },
    include: {
      card: true,
      cart: true,
      employee: true,
      PayMethod: true,
    }
  });
  return products;
};