import { Response } from "express";
import { UserRequest } from "../middlewares/userContext";
import { notificationService } from "../services/notificationService";

export const notificationController = {
  async list(req: UserRequest, res: Response) {
    const notifications = await notificationService.list(req.user!.userId);
    return res.json(notifications);
  },

  async markRead(req: UserRequest, res: Response) {
    await notificationService.markRead(req.params.id, req.user!.userId);
    return res.json({ success: true });
  }
};
