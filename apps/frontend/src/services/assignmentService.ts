import type { Assignment } from "../types/assignments";
import { assignmentRepository, type AuthFetch } from "../repositories/assignmentRepository";

export const assignmentService = {

    getAssignments: async(): Promise<Assignment[]> => {
        return await assignmentRepository.getAll();
    },

    getMyAssignments: async (authFetch: AuthFetch): Promise<Assignment[]> => {
        return await assignmentRepository.getMy(authFetch);
    },

    createAssignment: async (assignmentData: Omit<Assignment, "id" | "status" | "completedAt" | "userId">,
        authFetch?: AuthFetch
    ): Promise<Assignment> => {

        if (!assignmentData.adventurerId || !assignmentData.questId || !assignmentData.dueDate) {
            throw new Error( "Please select an adventure, a quest, and a due date.");
        }

        return await assignmentRepository.create(assignmentData, authFetch);
    },

    removeAssignment: async(id: number, authFetch?: AuthFetch): Promise<void> => {
        await assignmentRepository.remove(id, authFetch);
    },

    completeAssignment: async (id: number, authFetch?: AuthFetch): Promise<Assignment> => {
        return await assignmentRepository.complete(id, authFetch)
    }

};