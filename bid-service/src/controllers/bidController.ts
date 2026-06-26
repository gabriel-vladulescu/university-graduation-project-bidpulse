import { Response } from "express";
import { UserRequest } from "../middlewares/userContext";
import { bidService } from "../services/bidService";

export const bidController = {
  async placeBid(req: UserRequest, res: Response) {
    try {
      const { auctionId, amount } = req.body;
      if (!auctionId || Number(amount) <= 0) {
        return res.status(400).json({ message: "auctionId and positive amount are required" });
      }

      const bid = await bidService.placeBid({
        auctionId,
        amount: Number(amount),
        userId: req.user!.userId,
        bidderName: req.user!.fullName
      });
      return res.status(201).json(bid);
    } catch (error: any) {
      return res.status(400).json({ message: error.response?.data?.message || error.message });
    }
  },

  async listByAuction(req: UserRequest, res: Response) {
    const bids = await bidService.listByAuction(req.params.auctionId);
    return res.json(bids);
  },

  async listByUser(req: UserRequest, res: Response) {
    if (req.user!.role !== "ADMIN" && req.user!.userId !== req.params.userId) {
      return res.status(403).json({ message: "You can only view your own bids" });
    }

    const bids = await bidService.listByUser(req.params.userId);
    return res.json(bids);
  }
};
