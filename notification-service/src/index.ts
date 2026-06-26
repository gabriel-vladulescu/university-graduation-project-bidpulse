import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { consumeEvents } from "./config/rabbitmq";
import { notificationRoutes } from "./routes/notificationRoutes";
import { notificationService } from "./services/notificationService";

const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "notification-service", status: "ok" }));
app.use("/notifications", notificationRoutes);

consumeEvents(notificationService.handleEvent).catch((error) => {
  console.error("RabbitMQ consumer failed", error);
});

app.listen(env.port, () => {
  console.log(`notification-service listening on port ${env.port}`);
});
