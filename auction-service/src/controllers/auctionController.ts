import { Response } from "express";
import { AuctionCategory } from "@prisma/client";
import { UserRequest } from "../middlewares/userContext";
import { auctionService } from "../services/auctionService";

export const auctionController = {
  async uploadImage(req: UserRequest, res: Response) {
    const file = (req as any).file;
    if (!file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const baseUrl = process.env.PUBLIC_BASE_URL || "http://localhost:3002";
    return res.status(201).json({
      imageUrl: `${baseUrl}/uploads/${file.filename}`
    });
  },

  async create(req: UserRequest, res: Response) {
    try {
      const { title, description, imageUrl, startingPrice, durationMinutes, category } = req.body;
      if (!title || !description || Number(startingPrice) <= 0) {
        return res.status(400).json({ message: "title, description and positive startingPrice are required" });
      }

      const normalizedDuration = Math.max(1, Number(durationMinutes) || 60);
      const validCategories = Object.values(AuctionCategory);
      const normalizedCategory = validCategories.includes(category) ? category as AuctionCategory : AuctionCategory.OTHER;
      const auction = await auctionService.create({
        title,
        description,
        imageUrl,
        startingPrice: Number(startingPrice),
        durationMinutes: normalizedDuration,
        category: normalizedCategory,
        ownerId: req.user!.userId,
        ownerName: req.user!.fullName
      });
      return res.status(201).json(auction);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  },

  async list(_req: UserRequest, res: Response) {
    const auctions = await auctionService.list();
    return res.json(auctions);
  },

  async get(req: UserRequest, res: Response) {
    try {
      const auction = await auctionService.get(req.params.id);
      return res.json(auction);
    } catch (error: any) {
      return res.status(404).json({ message: error.message });
    }
  },

  async start(req: UserRequest, res: Response) {
    try {
      const auction = await auctionService.start(req.params.id, req.user!);
      return res.json(auction);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  },

  async end(req: UserRequest, res: Response) {
    try {
      const auction = await auctionService.end(req.params.id, req.user!);
      return res.json(auction);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  },

  async updateCurrentPrice(req: UserRequest, res: Response) {
    try {
      const auction = await auctionService.updateCurrentPrice(req.params.id, {
        currentPrice: Number(req.body.currentPrice),
        winnerId: req.body.winnerId,
        winnerName: req.body.winnerName
      });
      return res.json(auction);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  }
};
