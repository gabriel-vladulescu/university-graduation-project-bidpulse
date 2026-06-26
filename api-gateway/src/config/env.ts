import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "change-me",
  authServiceUrl: process.env.AUTH_SERVICE_URL || "http://localhost:3001",
  auctionServiceUrl: process.env.AUCTION_SERVICE_URL || "http://localhost:3002",
  bidServiceUrl: process.env.BID_SERVICE_URL || "http://localhost:3003",
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || "http://localhost:3004"
};
