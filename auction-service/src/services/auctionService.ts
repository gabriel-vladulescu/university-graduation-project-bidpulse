import { AuctionStatus, AuctionCategory } from "@prisma/client";
import { publishEvent } from "../config/rabbitmq";
import { auctionRepository } from "../repositories/auctionRepository";

function canManageAuction(auction: any, user: { userId: string; role: string }) {
  return auction.ownerId === user.userId || user.role === "ADMIN";
}

export const auctionService = {
  async create(input: { title: string; description: string; imageUrl?: string; startingPrice: number; durationMinutes: number; ownerId: string; ownerName?: string; category?: AuctionCategory }) {
    const auction = await auctionRepository.create(input);
    await publishEvent("auction.created", auction);
    return auction;
  },

  list() {
    return auctionRepository.list();
  },

  async get(id: string) {
    const auction = await auctionRepository.findById(id);
    if (!auction) {
      throw new Error("Auction not found");
    }
    return auction;
  },

  async start(id: string, user: { userId: string; role: string }) {
    const auction = await this.get(id);
    if (!canManageAuction(auction, user)) {
      throw new Error("Only the owner or an admin can start this auction");
    }
    if (auction.status !== AuctionStatus.DRAFT) {
      throw new Error("Only draft auctions can be started");
    }

    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + auction.durationMinutes * 60 * 1000);
    const updatedAuction = await auctionRepository.update(id, {
      status: AuctionStatus.ACTIVE,
      startTime,
      endTime
    });
    await publishEvent("auction.started", updatedAuction);
    return updatedAuction;
  },

  async end(id: string, user: { userId: string; role: string }) {
    const auction = await this.get(id);
    if (!canManageAuction(auction, user)) {
      throw new Error("Only the owner or an admin can end this auction");
    }
    if (auction.status === AuctionStatus.ENDED) {
      throw new Error("Auction is already ended");
    }

    const updatedAuction = await auctionRepository.update(id, {
      status: AuctionStatus.ENDED,
      endTime: new Date()
    });
    await publishEvent("auction.ended", updatedAuction);
    return updatedAuction;
  },

  async endExpiredAuctions() {
    const expiredAuctions = await auctionRepository.listExpiredActive(new Date());

    for (const auction of expiredAuctions) {
      const updatedAuction = await auctionRepository.update(auction.id, {
        status: AuctionStatus.ENDED,
        endTime: new Date()
      });
      await publishEvent("auction.ended", updatedAuction);
    }

    return expiredAuctions.length;
  },

  async updateCurrentPrice(id: string, input: { currentPrice: number; winnerId: string; winnerName?: string }) {
    const auction = await this.get(id);
    const updatedAuction = await auctionRepository.update(id, {
      currentPrice: input.currentPrice,
      winnerId: input.winnerId,
      winnerName: input.winnerName || null
    });

    await publishEvent("auction.price_updated", {
      auctionId: id,
      previousPrice: auction.currentPrice,
      currentPrice: updatedAuction.currentPrice,
      winnerId: updatedAuction.winnerId,
      winnerName: updatedAuction.winnerName
    });

    return updatedAuction;
  }
};
