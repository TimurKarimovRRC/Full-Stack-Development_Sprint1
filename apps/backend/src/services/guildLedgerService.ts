import type { GuildReputation } from "@prisma/client";
import { prisma } from "../db/prisma.js";

interface GuildMemberUpdate {
    notes?: string | null;
    reputation?: GuildReputation;
}

export const guildLedgerService = {
    async getGuild(userId: string) {
        return prisma.favoriteAdventurer.findMany({
            where: { userId },
            include: {
                adventurer: true,
            },
            orderBy: {
                recruitedAt: "desc",
            },
        });
    },

    async recruitAdventurer(userId: string, adventurerId: number) {
        return prisma.favoriteAdventurer.upsert({
            where: {
                userId_adventurerId: {
                    userId,
                    adventurerId,
                },
            },
            update: {},
            create: {
                userId,
                adventurerId,
            },
        });
    },

    async dismissAdventurer(userId: string, adventurerId: number) {
        return prisma.favoriteAdventurer.deleteMany({
            where: {
                userId,
                adventurerId,
            },
        });
    },

    async updateGuildMember(
        userId: string,
        adventurerId: number,
        data: GuildMemberUpdate
    ) {
        return prisma.favoriteAdventurer.updateMany({
            where: {
                userId,
                adventurerId,
            },
            data,
        });
    },
};