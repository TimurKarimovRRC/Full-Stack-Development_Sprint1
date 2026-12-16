import type { Adventurer } from "../types/adventurer";

export type GuildReputation = "TRUSTED" | "ELITE" | "BLACKLISTED";

export interface GuildMember {
    userId: string;
    adventurerId: number;
    notes: string | null;
    reputation: GuildReputation;
    recruitedAt: string;
    adventurer: Adventurer;
}

export interface GuildMemberUpdate {
    notes?: string | null;
    reputation?: GuildReputation;
}

type AuthenticatedFetch = (
    path: string,
    options?: RequestInit
) => Promise<Response>;

export const guildLedgerRepository = {
    async getGuild(
        authenticatedFetch: AuthenticatedFetch
    ): Promise<GuildMember[]> {
        const response = await authenticatedFetch("/api/guild");

        if (!response.ok) {
            throw new Error("Unable to load guild.");
        }

        return response.json();
    },

    async recruit(
        authenticatedFetch: AuthenticatedFetch,
        adventurerId: number
    ): Promise<void> {
        const response = await authenticatedFetch(
            `/api/guild/${adventurerId}`,
            {
                method: "POST",
            }
        );

        if (!response.ok) {
            throw new Error("Unable to recruit adventurer.");
        }
    },

    async dismiss(
        authenticatedFetch: AuthenticatedFetch,
        adventurerId: number
    ): Promise<void> {
        const response = await authenticatedFetch(
            `/api/guild/${adventurerId}`,
            {
                method: "DELETE",
            }
        );

        if (!response.ok) {
            throw new Error("Unable to dismiss adventurer.");
        }
    },

    async updateGuildMember(
        authenticatedFetch: AuthenticatedFetch,
        adventurerId: number,
        data: GuildMemberUpdate
    ): Promise<void> {
        const response = await authenticatedFetch(
            `/api/guild/${adventurerId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update guild member.");
        }
    },
};