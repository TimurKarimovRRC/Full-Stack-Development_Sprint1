import type { Request, Response, NextFunction } from "express";
import { assignmentService } from "../services/assignmentService.js";

export const assignmentController = {

    getAssignments: async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const assignments = await assignmentService.getAllAssignments();
            res.status(200).json(assignments);
        } catch (error) {
            next(error);
        }
    },

    getMyAssignments: async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = res.locals.userId as string;
            const assignments = await assignmentService.getAssignmentsByUser(userId);
            res.status(200).json(assignments);
        } catch (error) {
            next(error);
        }
    },

    createAssignment: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { questId, adventurerId, dueDate } = req.body;
            const userId = res.locals.userId as string;

            const newAssignment = await assignmentService.createAssignment(
                { questId, adventurerId, dueDate },
                userId
            );

            res.status(201).json(newAssignment);
        } catch (error) {
            next(error);
        }
    },

    completedAssignment: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id as string);
            const userId = res.locals.userId as string;

            const updated = await assignmentService.completedAssignment(id, userId);

            if (!updated) {
                res.status(404).json({ error: "Assignment not found." });
                return;
            }

            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    },

    deleteAssignment: async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = parseInt(req.params.id as string);
            const userId = res.locals.userId as string;

            const deleted = await assignmentService.deleteAssignment(id, userId);

            if (!deleted) {
                res.status(404).json({ error: "Assignment not found." });
                return;
            }

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

};