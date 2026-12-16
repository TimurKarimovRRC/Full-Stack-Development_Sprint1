import { useState, useEffect } from "react";
import { useAuth } from "@clerk/react";
import type { Adventurer } from "../types/adventurer";
import type { Quest } from "../types/quest";
import type { Assignment} from "../types/assignments";
import { assignmentService } from "../services/assignmentService";
import { questRepository } from "../repositories/questRepository";
import { adventurerRepo } from "../repositories/adventurerRepo";
import { useAuthenticatedFetch } from "./useAuthenticatedFetch";


export function useAssignments() {
    const { isSignedIn } = useAuth();
    const authFetch = useAuthenticatedFetch();

    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [myAssignments, setMyAssignments] = useState<Assignment[]>([]);
    const [quests, setQuests] = useState<Quest[]>([]);
    const [adventurers, setAdventurers] = useState<Adventurer[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try { 
                const loadedAssignments = await assignmentService.getAssignments();
                const loadedQuests = await questRepository.getAll();
                const loadedAdventurers = await adventurerRepo.fetchAll();
                
                setAssignments(loadedAssignments);
                setQuests(loadedQuests);
                setAdventurers(loadedAdventurers);

                if (isSignedIn) {
                    const loadedMine = await assignmentService.getMyAssignments(authFetch);
                    setMyAssignments(loadedMine);
                } else {
                    setMyAssignments([]);
                }
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setIsLoading(false);

            }
        }     
        loadData();
    }, [isSignedIn, authFetch]);

    const addAssignment = async(assignmentData: Omit<Assignment, "id" | "status" | "completedAt" | "userId">) => {
        const newAssignment = await assignmentService.createAssignment(assignmentData, authFetch);
        setAssignments((current) => [...current, newAssignment]);
        if (isSignedIn) {
            setMyAssignments((current) => [...current, newAssignment]);
        }
    };

    const removeAssignment = async(id: number) => {
        await assignmentService.removeAssignment(id, authFetch);
        setAssignments((current) => current.filter((a) => a.id !== id));
        setMyAssignments((current) => current.filter((a) => a.id !== id));
    }

    const completeAssignment = async (id: number) => {
        const updatedAssignment = await assignmentService.completeAssignment(id, authFetch);

        setAssignments((current) =>
            current.map((a) => a.id === id ? updatedAssignment: a)
        );

        setMyAssignments((current) =>
            current.map((a) => (a.id === id ? updatedAssignment : a))
        );
    }

    return {
        assignments,
        myAssignments,
        quests,
        adventurers,
        isLoading,
        isSignedIn,
        addAssignment,
        removeAssignment,
        completeAssignment
    }
}