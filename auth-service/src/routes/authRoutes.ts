import { Router } from "express";
import { authController } from "../controllers/authController";
import { requireUser } from "../middlewares/auth";

export const authRoutes = Router();

authRoutes.post("/register", authController.register);
authRoutes.post("/login", authController.login);
authRoutes.get("/me", requireUser, authController.me);
