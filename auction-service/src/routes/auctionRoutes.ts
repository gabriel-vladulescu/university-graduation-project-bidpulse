import { Router } from "express";
import { auctionController } from "../controllers/auctionController";
import { uploadAuctionImage } from "../middlewares/upload";
import { requireUser } from "../middlewares/userContext";

export const auctionRoutes = Router();

auctionRoutes.get("/", auctionController.list);
auctionRoutes.post("/images", requireUser, uploadAuctionImage.single("image"), auctionController.uploadImage);
auctionRoutes.get("/:id", auctionController.get);
auctionRoutes.post("/", requireUser, auctionController.create);
auctionRoutes.patch("/:id/start", requireUser, auctionController.start);
auctionRoutes.patch("/:id/end", requireUser, auctionController.end);
auctionRoutes.patch("/:id/current-price", auctionController.updateCurrentPrice);
