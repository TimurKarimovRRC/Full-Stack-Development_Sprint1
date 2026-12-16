import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import { prisma } from "../../../db/prisma.js";

export const requireAppUser: RequestHandler = async (req, res, next) => {
    const { userId } = getAuth(req);

    if (!userId) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }

    const user = await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId },
    });

    res.locals.userId = user.id;

    next();
};