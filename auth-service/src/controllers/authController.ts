import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth";
import { authService } from "../services/authService";

export const authController = {
  async register(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, password, fullName } = req.body;
      if (!email || !password || !fullName) {
        return res.status(400).json({ message: "email, password and fullName are required" });
      }

      const user = await authService.register({ email, password, fullName });
      return res.status(201).json(user);
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  },

  async login(req: AuthenticatedRequest, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: "email and password are required" });
      }

      const result = await authService.login({ email, password });
      return res.json(result);
    } catch (error: any) {
      return res.status(401).json({ message: error.message });
    }
  },

  async me(req: AuthenticatedRequest, res: Response) {
    try {
      const user = await authService.profile(req.user!.userId);
      return res.json(user);
    } catch (error: any) {
      return res.status(404).json({ message: error.message });
    }
  }
};
