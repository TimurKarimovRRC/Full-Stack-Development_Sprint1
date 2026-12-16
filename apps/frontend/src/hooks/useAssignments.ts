import { useState, useEffect } from "react";
import { useAuth } from "@clerk/react";
import type { Adventurer } from "../types/adventurer";
import type { Quest } from "../types/quest";
import type { Assignment } from "../types/assignments";
import { assignmentService } from "../services/assignmentService";
import { questRepository } from "../repositories/questRepository";
import { adventurerRepo } from "../repositories/adventurerRepo";
import { useAuthenticatedFetch } from "./useAuthenticatedFetch";

interface AssignmentData {
    ownerId: string | null;
    assignments: Assignment[];
    myAssignments: Assignment[];
    quests: Quest[];
    adventurers: Adventurer[];
}

export function useAssignments() {
    const { isLoaded, isSignedIn, userId } = useAuth();
    const authFetch = useAuthenticatedFetch();

    const ownerId = isSignedIn ? userId ?? null : null;

    const [data, setData] = useState<AssignmentData | null>(null);

    useEffect(() => {
        if (!isLoaded) {
            return;
        }

        let active = true;

        async function loadData() {
            try {
                const [assignments, quests, adventurers] = await Promise.all([
                    assignmentService.getAssignments(),
                    questRepository.getAll(),
                    adventurerRepo.fetchAll()
                ]);

                if (!active) {
                    return;
                }

                let myAssignments: Assignment[] = [];

                if (ownerId) {
                    try {
                        myAssignments =
                            await assignmentService.getMyAssignments(authFetch);
                    } catch (error) {
                        console.error("Failed to load personal assignments", error);
                    }
                }

                if (active) {
                    setData({
                        ownerId,
                        assignments,
                        myAssignments,
                        quests,
                        adventurers
                    });
                }
            } catch (error) {
                console.error("Failed to load data", error);

                if (active) {
                    setData({
                        ownerId,
                        assignments: [],
                        myAssignments: [],
                        quests: [],
                        adventurers: []
                    });
                }
            }
        }

        loadData();

        return () => {
            active = false;
        };
    }, [isLoaded, ownerId, authFetch]);

    const visibleData =
        isLoaded && data?.ownerId === ownerId ? data : null;

    const addAssignment = async (
        assignmentData: Omit<
            Assignment,
            "id" | "status" | "completedAt" | "userId"
        >
    ) => {
        if (!ownerId) {
            throw new Error("Sign in required.");
        }

        const newAssignment = await assignmentService.createAssignment(
            assignmentData,
            authFetch
        );

        setData(current => {
            if (!current || current.ownerId !== ownerId) {
                return current;
            }

            return {
                ...current,
                myAssignments: [...current.myAssignments, newAssignment]
            };
        });
    };

    const removeAssignment = async (id: number) => {
        if (!ownerId) {
            throw new Error("Sign in required.");
        }

        await assignmentService.removeAssignment(id, authFetch);

        setData(current => {
            if (!current || current.ownerId !== ownerId) {
                return current;
            }

            return {
                ...current,
                myAssignments: current.myAssignments.filter(a => a.id !== id)
            };
        });
    };

    const completeAssignment = async (id: number) => {
        if (!ownerId) {
            throw new Error("Sign in required.");
        }

        const updatedAssignment =
            await assignmentService.completeAssignment(id, authFetch);

        setData(current => {
            if (!current || current.ownerId !== ownerId) {
                return current;
            }

            return {
                ...current,
                myAssignments: current.myAssignments.map(a =>
                    a.id === id ? updatedAssignment : a
                )
            };
        });
    };

    return {
        assignments: visibleData?.assignments ?? [],
        myAssignments: visibleData?.myAssignments ?? [],
        quests: visibleData?.quests ?? [],
        adventurers: visibleData?.adventurers ?? [],
        isLoading: visibleData === null,
        isSignedIn,
        addAssignment,
        removeAssignment,
        completeAssignment
    };
}