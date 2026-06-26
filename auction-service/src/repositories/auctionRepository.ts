import { AuctionCategory } from "@prisma/client";
import { prisma } from "../config/prisma";

export const auctionRepository = {
  create(data: { title: string; description: string; imageUrl?: string; startingPrice: number; durationMinutes: number; ownerId: string; ownerName?: string; category?: AuctionCategory }) {
    return prisma.auction.create({
      data: {
        ...data,
        imageUrl: data.imageUrl || null,
        currentPrice: data.startingPrice
      }
    });
  },

  list() {
    return prisma.auction.findMany({ orderBy: { createdAt: "desc" } });
  },

  listExpiredActive(now: Date) {
    return prisma.auction.findMany({
      where: {
        status: "ACTIVE",
        endTime: {
          lte: now
        }
      }
    });
  },

  findById(id: string) {
    return prisma.auction.findUnique({ where: { id } });
  },

  update(id: string, data: any) {
    return prisma.auction.update({ where: { id }, data });
  }
};
