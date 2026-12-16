import "dotenv/config";
import express from "express";
import morgan from "morgan";
import { clerkMiddleware } from "@clerk/express";

import { corsMiddleware } from "./api/v1/middleware/corsConfig.js";
import { errorHandler } from "./api/v1/middleware/errorHandler.js";
import { requireAppUser } from "./api/v1/middleware/requireAppUser.js";
import assignmentRoute from "./api/v1/routes/assignmentRoute.js";
import { questRoutes } from "./api/v1/routes/questRoutes.js";
import adventurerRoutes from "./routes/adventurerRoutes.js";
import guildLedgerRoutes from "./routes/guildLedgerRoutes.js";

const app = express();

app.use(morgan("dev"));
app.use(corsMiddleware);
app.use(express.json());
app.use(clerkMiddleware());

app.use("/api/adventurers", adventurerRoutes);
app.use("/api/quests", questRoutes);
app.use("/api/v1/assignments", assignmentRoute);
app.use("/api/guild", guildLedgerRoutes);

app.get("/health", (_request, response) => {
    response.status(200).json({ status: "ok" });
});

app.get("/api/users/me", requireAppUser, (_req, res) => {
    res.status(200).json({
        userId: res.locals.userId,
    });
});

app.use(errorHandler);

export default app;