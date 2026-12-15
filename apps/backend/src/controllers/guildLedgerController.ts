import { GuildReputation, Prisma } from "@prisma/client";
import type { RequestHandler } from "express";
import { guildLedgerService } from "../services/guildLedgerService.js";

export const getGuild: RequestHandler = async (_req, res) => {
    const userId = res.locals.userId;

    const guild = await guildLedgerService.getGuild(userId);

    res.status(200).json(guild);
};

export const recruitAdventurer: RequestHandler = async (req, res) => {
    const userId = res.locals.userId;
    const adventurerId = Number(req.params.id);

    if (
        !Number.isInteger(adventurerId) ||
        adventurerId <= 0 ||
        adventurerId > 2147483647
    ) {
        res.status(400).json({ error: "Invalid adventurer ID" });
        return;
    }

    try {
        const member = await guildLedgerService.recruitAdventurer(
            userId,
            adventurerId
        );

        res.status(200).json(member);
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2003"
        ) {
            res.status(404).json({ error: "Adventurer not found" });
            return;
        }

        throw error;
    }
};

export const dismissAdventurer: RequestHandler = async (req, res) => {
    const userId = res.locals.userId;
    const adventurerId = Number(req.params.id);

    if (
        !Number.isInteger(adventurerId) ||
        adventurerId <= 0 ||
        adventurerId > 2147483647
    ) {
        res.status(400).json({ error: "Invalid adventurer ID" });
        return;
    }

    await guildLedgerService.dismissAdventurer(
        userId,
        adventurerId
    );

    res.status(204).send();
};

export const updateGuildMember: RequestHandler = async (req, res) => {
    const userId = res.locals.userId;
    const adventurerId = Number(req.params.id);

    if (
        !Number.isInteger(adventurerId) ||
        adventurerId <= 0 ||
        adventurerId > 2147483647
    ) {
        res.status(400).json({ error: "Invalid adventurer ID" });
        return;
    }

    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        res.status(400).json({ error: "Invalid request body" });
        return;
    }

    const { notes, reputation } = req.body;

    const data: {
        notes?: string | null;
        reputation?: GuildReputation;
    } = {};

    if (notes !== undefined) {
        if (notes !== null && typeof notes !== "string") {
            res.status(400).json({ error: "Invalid notes" });
            return;
        }

        if (typeof notes === "string" && notes.length > 1000) {
            res.status(400).json({
                error: "Notes cannot exceed 1000 characters",
            });
            return;
        }

        data.notes = typeof notes === "string"
            ? notes.trim() || null
            : null;
    }

    if (reputation !== undefined) {
        if (
            reputation !== GuildReputation.TRUSTED &&
            reputation !== GuildReputation.ELITE &&
            reputation !== GuildReputation.BLACKLISTED
        ) {
            res.status(400).json({ error: "Invalid guild reputation" });
            return;
        }

        data.reputation = reputation;
    }

    if (Object.keys(data).length === 0) {
        res.status(400).json({ error: "No fields to update" });
        return;
    }

    const result = await guildLedgerService.updateGuildMember(
        userId,
        adventurerId,
        data
    );

    if (result.count === 0) {
        res.status(404).json({ error: "Guild member not found" });
        return;
    }

    res.status(204).send();
};