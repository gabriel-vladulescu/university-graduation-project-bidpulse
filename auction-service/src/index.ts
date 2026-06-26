import cors from "cors";
import express from "express";
import { uploadDir } from "./middlewares/upload";
import { env } from "./config/env";
import { getRabbitChannel } from "./config/rabbitmq";
import { auctionRoutes } from "./routes/auctionRoutes";
import { auctionService } from "./services/auctionService";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadDir));
app.get("/health", (_req, res) => res.json({ service: "auction-service", status: "ok" }));
app.use("/auctions", auctionRoutes);

getRabbitChannel().catch((error) => {
  console.error("RabbitMQ connection failed", error);
});

setInterval(() => {
  auctionService.endExpiredAuctions().catch((error) => {
    console.error("Failed to end expired auctions", error);
  });
}, 5000);

app.listen(env.port, () => {
  console.log(`auction-service listening on port ${env.port}`);
});
