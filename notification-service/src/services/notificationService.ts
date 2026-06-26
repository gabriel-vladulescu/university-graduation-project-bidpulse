import { notificationRepository } from "../repositories/notificationRepository";

export const notificationService = {
  list(userId: string) {
    return notificationRepository.listByUser(userId);
  },

  markRead(id: string, userId: string) {
    return notificationRepository.markRead(id, userId);
  },

  async handleEvent(event: any) {
    if (event.event === "bid.placed" && event.previousHighestBidderId) {
      await notificationRepository.create({
        userId: event.previousHighestBidderId,
        auctionId: event.auctionId,
        type: "OUTBID",
        message: event.bidderName ? `${event.bidderName} outbid you.` : "You have been outbid."
      });
    }

    if (event.event === "auction.ended" && event.winnerId) {
      await notificationRepository.create({
        userId: event.winnerId,
        auctionId: event.id,
        type: "AUCTION_WON",
        message: "You won the auction."
      });
    }

    if (event.event === "auction.started" && event.ownerId) {
      await notificationRepository.create({
        userId: event.ownerId,
        auctionId: event.id,
        type: "AUCTION_STARTED",
        message: "Your auction has started."
      });
    }
  }
};
