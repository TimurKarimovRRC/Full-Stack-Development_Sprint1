import {
    Prisma,
    QuestDifficulty as PrismaQuestDifficulty,
    type Quest as PrismaQuest,
} from "@prisma/client";
import type {
    NewQuest,
    Quest,
    QuestDifficulty as ApiQuestDifficulty,
} from "../../../types/quest.js";
import { prisma } from "../../../db/prisma.js";

const prismaDifficulties: Record<ApiQuestDifficulty, PrismaQuestDifficulty> = {
    Easy: PrismaQuestDifficulty.Easy,
    Medium: PrismaQuestDifficulty.Medium,
    Hard: PrismaQuestDifficulty.Hard,
    Expert: PrismaQuestDifficulty.Expert,
};

const apiDifficulties: Record<PrismaQuestDifficulty, ApiQuestDifficulty> = {
    [PrismaQuestDifficulty.Easy]: "Easy",
    [PrismaQuestDifficulty.Medium]: "Medium",
    [PrismaQuestDifficulty.Hard]: "Hard",
    [PrismaQuestDifficulty.Expert]: "Expert",
};

function toApiQuest(quest: PrismaQuest): Quest {
    return {
        ...quest,
        difficulty: apiDifficulties[quest.difficulty],
    };
}

export const questRepository = {
    async getAll(): Promise<Quest[]> {
        const quests = await prisma.quest.findMany({
            orderBy: { id: "asc" },
        });
        return quests.map(toApiQuest);
    },

    async getFavorites(userId: string): Promise<Quest[]> {
        const quests = await prisma.quest.findMany({
            where: {
                favorites: {
                    some: { userId },
                },
            },
            orderBy: { id: "asc" },
        });
        return quests.map(toApiQuest);
    },

    async addFavorite(userId: string, questId: number): Promise<Quest | undefined> {
        const quest = await prisma.quest.findUnique({
            where: { id: questId },
        });

        if (!quest) {
            return undefined;
        }

        await prisma.questFavorite.upsert({
            where: {
                userId_questId: { userId, questId },
            },
            create: { userId, questId },
            update: {},
        });

        return toApiQuest(quest);
    },

    async removeFavorite(userId: string, questId: number): Promise<void> {
        await prisma.questFavorite.deleteMany({
            where: { userId, questId },
        });
    },

    async create(quest: NewQuest): Promise<Quest> {
        const createdQuest = await prisma.quest.create({
            data: {
                ...quest,
                difficulty: prismaDifficulties[quest.difficulty],
            },
        });
        return toApiQuest(createdQuest);
    },

    async updateReward(id: number, reward: string): Promise<Quest | undefined> {
        try {
            const updatedQuest = await prisma.quest.update({
                where: { id },
                data: { reward },
            });
            return toApiQuest(updatedQuest);
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                return undefined;
            }
            throw error;
        }
    },

    async delete(id: number): Promise<boolean> {
        const result = await prisma.quest.deleteMany({ where: { id } });
        return result.count > 0;
    },
};
