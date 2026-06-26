import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { apiRoutes } from "./routes";

const app = express();

app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "api-gateway", status: "ok" }));
app.use("/api", apiRoutes);

app.listen(env.port, () => {
  console.log(`api-gateway listening on port ${env.port}`);
});
