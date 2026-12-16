import { z } from "zod";

const MAX_INT = 2147483647;

export const assignmentSchema = z.object({
    questId: z.number().int().positive().max(MAX_INT),

    adventurerId: z.number().int().positive().max(MAX_INT),

    dueDate: z.string().min(1, "Due date is required")
        .refine((dateString) => {
            const selectedDate = new Date(dateString);
            const today = new Date();

            today.setHours(0, 0, 0, 0);

            return !Number.isNaN(selectedDate.getTime())
                && selectedDate >= today;
        }, {
            message: "Due date must be valid and cannot be in the past."
        })
});

export const assignmentIdSchema = z.string()
    .regex(/^\d+$/, "Assignment ID must be a number.")
    .refine((value) => {
        const id = Number(value);

        return Number.isSafeInteger(id)
            && id > 0
            && id <= MAX_INT;
    }, {
        message: "Assignment ID is out of range."
    });