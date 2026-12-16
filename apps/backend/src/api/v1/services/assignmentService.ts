import { prisma } from "../../../db/prisma.js";

export const assignmentService = {

    getAllAssignments: async () => {
        return await prisma.questAssignment.findMany({
            where: {
                userId: {
                    in: ["legacy-assignment-owner", "seed-user-1"]
                }
            },
            select: {
                id: true,
                questId: true,
                adventurerId: true,
                status: true,
                dueDate: true,
                completedAt: true,
                quest: true,
                adventurer: true
            }
        });
    },

    getAssignmentsByUser: async (userId: string) => {
        return await prisma.questAssignment.findMany({
            where: { userId },
            include: {
                quest: true,
                adventurer: true
            }
        });
    },

    createAssignment: async (
        data: {
            questId: number,
            adventurerId: number,
            dueDate: string
        },
        userId: string
    ) => {
        return await prisma.questAssignment.create({
            data: {
                questId: data.questId,
                adventurerId: data.adventurerId,
                dueDate: new Date(data.dueDate),
                userId
            }
        });
    },

    completedAssignment: async (id: number, userId: string) => {
        const result = await prisma.questAssignment.updateMany({
            where: { id, userId },
            data: {
                status: "COMPLETED",
                completedAt: new Date()
            }
        });

        if (result.count === 0) {
            return null;
        }

        return await prisma.questAssignment.findFirst({
            where: { id, userId }
        });
    },

    deleteAssignment: async (id: number, userId: string) => {
        const result = await prisma.questAssignment.deleteMany({
            where: { id, userId }
        });

        return result.count > 0;
    }

};