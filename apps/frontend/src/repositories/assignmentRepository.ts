import type { Assignment } from "../types/assignments";
import { apiBaseUrl } from "../services/apiConfig";


const API_BASE_URL = `${apiBaseUrl}/api/v1`;

export type AuthFetch = (path: string, options?: RequestInit) => Promise<Response>;

const defaultFetch: AuthFetch = (path, options) => fetch(`${apiBaseUrl}${path}`, options);

export const assignmentRepository = {

    //public
    getAll: async (): Promise<Assignment[]> => {
        const response = await fetch(`${API_BASE_URL}/assignments`);
        if (!response.ok) throw new Error("Failed to fetch assignments.");
        return response.json()
    },

    //signed-in - only the current user's assignments
    getMy: async (authFetch: AuthFetch): Promise<Assignment[]> => {
        const response = await authFetch("/api/v1/assignments/my");
        if (!response.ok) throw new Error("Failed to fetch my assignments.");
        return response.json();
    },

    create: async (data: Omit<Assignment, "id" | "status" | "completedAt" | "userId">,
        authFetch: AuthFetch = defaultFetch
    ): Promise<Assignment> => {
        const response = await authFetch("/api/v1/assignments", {
            method: "POST",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error("Failed to create assignment.");
        return response.json();
    },

    complete: async (id: number, authFetch: AuthFetch = defaultFetch): Promise<Assignment> => {
        const response = await authFetch(`/api/v1/assignments/${id}/complete`, {
            method: "PATCH"
        });

        if (!response.ok) throw new Error("Failed to complete assignment.");
        return response.json();
    },

    remove: async (id: number, authFetch: AuthFetch = defaultFetch): Promise<void> => {
        const response = await authFetch(`/api/v1/assignments/${id}`, {
            method: "DELETE"
        });
        if (!response.ok) throw new Error("Failed to delete assignment.");
    }
    
    
}

