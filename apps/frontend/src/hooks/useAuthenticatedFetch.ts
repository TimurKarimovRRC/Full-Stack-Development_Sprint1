import { useAuth } from "@clerk/react";
import { useCallback } from "react";
import { apiBaseUrl } from "../services/apiConfig";

export function useAuthenticatedFetch() {
    const { getToken } = useAuth();

    return useCallback(
        async (path: string, options: RequestInit = {}) => {
            const token = await getToken();

            if (!token) {
                throw new Error("Authentication required");
            }

            const headers = new Headers(options.headers);
            headers.set("Authorization", `Bearer ${token}`);

            return fetch(`${apiBaseUrl}${path}`, {
                ...options,
                headers,
            });
        },
        [getToken]
    );
}