import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    fullName?: string;
    role: string;
  };
}

export function requireUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const headerUserId = req.header("x-user-id");

  if (headerUserId) {
    req.user = {
      userId: headerUserId,
      email: req.header("x-user-email") || "",
      fullName: req.header("x-user-name") || "",
      role: req.header("x-user-role") || "USER"
    };
    return next();
  }

  const token = req.header("authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret) as AuthenticatedRequest["user"];
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
