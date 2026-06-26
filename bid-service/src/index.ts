import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { getRabbitChannel } from "./config/rabbitmq";
import { bidRoutes } from "./routes/bidRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "bid-service", status: "ok" }));
app.use("/bids", bidRoutes);

getRabbitChannel().catch((error) => {
  console.error("RabbitMQ connection failed", error);
});

app.listen(env.port, () => {
  console.log(`bid-service listening on port ${env.port}`);
});
