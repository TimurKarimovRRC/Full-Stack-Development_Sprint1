import { useAuth } from "@clerk/react";
import { useCallback, useEffect, useState } from "react";
import { useAuthenticatedFetch } from "./useAuthenticatedFetch";
import {
    guildLedgerRepository,
    type GuildMember,
    type GuildMemberUpdate,
} from "../repositories/guildLedgerRepository";

interface GuildState {
    userId: string;
    revision: number;
    members: GuildMember[];
    error: string | null;
}

export function useGuildLedger() {
    const { isLoaded, isSignedIn, userId } = useAuth();
    const authenticatedFetch = useAuthenticatedFetch();

    const [state, setState] = useState<GuildState | null>(null);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        if (!isLoaded || !isSignedIn || !userId) {
            return;
        }

        let active = true;

        guildLedgerRepository
            .getGuild(authenticatedFetch)
            .then((members) => {
                if (active) {
                    setState({
                        userId,
                        revision,
                        members,
                        error: null,
                    });
                }
            })
            .catch((error: unknown) => {
                if (active) {
                    setState({
                        userId,
                        revision,
                        members: [],
                        error:
                            error instanceof Error
                                ? error.message
                                : "Unable to load guild.",
                    });
                }
            });

        return () => {
            active = false;
        };
    }, [isLoaded, isSignedIn, userId, authenticatedFetch, revision]);

    const refreshGuild = useCallback(() => {
        setRevision((previous) => previous + 1);
    }, []);

    async function recruitAdventurer(adventurerId: number) {
        await guildLedgerRepository.recruit(
            authenticatedFetch,
            adventurerId
        );

        refreshGuild();
    }

    async function dismissAdventurer(adventurerId: number) {
        await guildLedgerRepository.dismiss(
            authenticatedFetch,
            adventurerId
        );

        refreshGuild();
    }

    async function updateGuildMember(
        adventurerId: number,
        data: GuildMemberUpdate
    ) {
        await guildLedgerRepository.updateGuildMember(
            authenticatedFetch,
            adventurerId,
            data
        );

        refreshGuild();
    }

    const currentState =
        isSignedIn && state?.userId === userId ? state : null;

    const guild = currentState?.members ?? [];

    function isRecruited(adventurerId: number): boolean {
        return guild.some(
            (member) => member.adventurerId === adventurerId
        );
    }

    return {
        guild,
        isSignedIn,
        isLoading:
            !isLoaded ||
            Boolean(
                isSignedIn &&
                (!currentState || currentState.revision !== revision)
            ),
        error: currentState?.error ?? null,
        recruitAdventurer,
        dismissAdventurer,
        updateGuildMember,
        isRecruited,
        refreshGuild,
    };
}