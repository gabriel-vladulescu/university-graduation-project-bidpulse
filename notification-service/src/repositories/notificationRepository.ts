import { prisma } from "../config/prisma";

export const notificationRepository = {
  create(data: { userId: string; auctionId?: string; type: string; message: string }) {
    return prisma.notification.create({ data });
  },

  listByUser(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  },

  markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true }
    });
  }
};
