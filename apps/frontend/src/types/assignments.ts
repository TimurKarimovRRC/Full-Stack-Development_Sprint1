import type { Quest } from "@shared/quest";
import type { Adventurer } from "./adventurer";

export interface Assignment {
    id: number;
    adventurerId: number;
    questId: number;
    userId: string;
    dueDate: string;
    status: "IN_PROGRESS" | "COMPLETED";
    completedAt?: string | null;

    quest?: Quest;
    adventurer?: Adventurer;

}
