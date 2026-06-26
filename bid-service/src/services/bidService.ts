import axios from "axios";
import { env } from "../config/env";
import { publishEvent } from "../config/rabbitmq";
import { bidRepository } from "../repositories/bidRepository";

export const bidService = {
  async placeBid(input: { auctionId: string; amount: number; userId: string; bidderName?: string }) {
    const auctionResponse = await axios.get(`${env.auctionServiceUrl}/auctions/${input.auctionId}`);
    const auction = auctionResponse.data;

    if (auction.status !== "ACTIVE") {
      throw new Error("Auction is not active");
    }

    if (auction.endTime && new Date(auction.endTime).getTime() <= Date.now()) {
      throw new Error("Auction has ended");
    }

    if (input.amount <= Number(auction.currentPrice)) {
      throw new Error("Bid amount must be higher than the current price");
    }

    const previousHighestBidderId = auction.winnerId && auction.winnerId !== input.userId ? auction.winnerId : null;
    const bid = await bidRepository.create(input);

    await axios.patch(`${env.auctionServiceUrl}/auctions/${input.auctionId}/current-price`, {
      currentPrice: input.amount,
      winnerId: input.userId,
      winnerName: input.bidderName
    });

    await publishEvent("bid.placed", {
      auctionId: input.auctionId,
      userId: input.userId,
      bidderName: input.bidderName,
      previousHighestBidderId,
      amount: input.amount,
      createdAt: bid.createdAt
    });

    return bid;
  },

  listByAuction(auctionId: string) {
    return bidRepository.listByAuction(auctionId);
  },

  listByUser(userId: string) {
    return bidRepository.listByUser(userId);
  }
};
