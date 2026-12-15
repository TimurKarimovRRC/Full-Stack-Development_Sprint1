import { prisma } from "../../../db/prisma.js";

export const assignmentService = {

    // list all
    getAllAssignments: async() => {
        return await prisma.questAssignment.findMany({
            include: {
                quest: true,
                adventurer: true
            }
        });
    },

    //list only the signed in user's assignment.
    getAssignmentsByUser: async(userId: string) => {
        return await prisma.questAssignment.findMany({
            where: { userId },
            include: {
                quest: true,
                adventurer: true
            }
        });
    },

    // create new
    createAssignment: async(data: { questId: number, adventurerId: number, dueDate: string}, userId: string) => {
        return await prisma.questAssignment.create({
            data: {
                questId: data.questId,
                adventurerId: data.adventurerId,
                dueDate: new Date(data.dueDate),
                userId
            }
        });

    },

    // mark as completed
    completedAssignment: async(id: number, userId: string) => {
        const result = await prisma.questAssignment.updateMany({
            where: { id, userId },
            data: {
                status: "COMPLETED",
                completedAt: new Date(),
            }
        });

        if (result.count === 0) {
            throw new Error("Assignment not found");
        }

        return await prisma.questAssignment.findUnique({ where: { id} });
    },

    // remove assignment
    deleteAssignment: async(id: number, userId: string) => {
        const result = await prisma.questAssignment.deleteMany({
            where: { id, userId }
        });

        if (result.count === 0) {
            throw new Error("Assignment not found");
        } 
    }

};