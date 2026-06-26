import { Router } from "express";
import { notificationController } from "../controllers/notificationController";
import { requireUser } from "../middlewares/userContext";

export const notificationRoutes = Router();

notificationRoutes.get("/", requireUser, notificationController.list);
notificationRoutes.patch("/:id/read", requireUser, notificationController.markRead);
