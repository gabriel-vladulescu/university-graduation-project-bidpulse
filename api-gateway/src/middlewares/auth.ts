import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface GatewayRequest extends Request {
  user?: {
    userId: string;
    email: string;
    fullName?: string;
    role: string;
  };
}

export function getUserHeaders(req: GatewayRequest) {
  if (!req.user) {
    return {};
  }

  return {
    "x-user-id": req.user.userId,
    "x-user-email": req.user.email,
    "x-user-name": req.user.fullName || req.user.email,
    "x-user-role": req.user.role
  };
}

export function requireJwt(req: GatewayRequest, res: Response, next: NextFunction) {
  const token = req.header("authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret) as GatewayRequest["user"];
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
