import { prisma } from "../config/prisma";

export const bidRepository = {
  create(data: { auctionId: string; userId: string; bidderName?: string; amount: number }) {
    return prisma.bid.create({ data });
  },

  listByAuction(auctionId: string) {
    return prisma.bid.findMany({
      where: { auctionId },
      orderBy: { createdAt: "desc" }
    });
  },

  listByUser(userId: string) {
    return prisma.bid.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  }
};
