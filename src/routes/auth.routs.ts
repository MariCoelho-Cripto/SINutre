import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/auth.routes.js";
import const app = express();

app.use(cors({origin: eno.frontendUrl, credentials: true}));

app.use(express.json());
app.use("/auth", authRoutes);
app.get("/health", (_req, res) => {
    res.json({ statu: "ok"});
});