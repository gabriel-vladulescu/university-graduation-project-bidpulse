import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { authRoutes } from "./routes/authRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ service: "auth-service", status: "ok" }));
app.use("/auth", authRoutes);

app.listen(env.port, () => {
  console.log(`auth-service listening on port ${env.port}`);
});
