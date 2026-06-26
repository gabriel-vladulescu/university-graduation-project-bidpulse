import { NextFunction, Request, Response } from "express";

export interface UserRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

export function requireUser(req: UserRequest, res: Response, next: NextFunction) {
  const userId = req.header("x-user-id");
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  req.user = {
    userId,
    email: req.header("x-user-email") || "",
    role: req.header("x-user-role") || "USER"
  };
  return next();
}
