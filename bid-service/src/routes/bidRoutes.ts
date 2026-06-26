import { Router } from "express";
import { bidController } from "../controllers/bidController";
import { requireUser } from "../middlewares/userContext";

export const bidRoutes = Router();

bidRoutes.post("/", requireUser, bidController.placeBid);
bidRoutes.get("/auction/:auctionId", bidController.listByAuction);
bidRoutes.get("/user/:userId", requireUser, bidController.listByUser);
