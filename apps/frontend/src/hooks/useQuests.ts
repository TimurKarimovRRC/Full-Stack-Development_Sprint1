import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { useAuthenticatedFetch } from "./useAuthenticatedFetch";
import { questService } from "../services/questService";
import type { NewQuest, Quest } from "../types/quest";

type FavoriteState = {
    userId: string;
    ids: Set<number>;
    error: string | null;
};

const EMPTY_FAVORITE_IDS = new Set<number>();

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "An unexpected quest error occurred.";
}

/**
 * Loads quests and exposes service-backed quest operations to React components.
 *
 * Returns:
 * - `quests`: the current quest list for rendering or selection.
 * - `isLoading`: whether the initial quest load is in progress.
 * - `error`: the latest load or mutation error message, or `null` when there is none.
 * - `refresh`: reloads the list from the service.
 * - `createQuest`: validates and creates a quest through the service, then adds it to the list.
 * - `updateQuestReward`: validates and updates a quest reward through the service.
 * - `deleteQuest`: deletes a quest through the service, then removes it from the list.
 */
export function useQuests() {
    const { isLoaded: isAuthLoaded, isSignedIn, userId } = useAuth();
    const authenticatedFetch = useAuthenticatedFetch();
    const [quests, setQuests] = useState<Quest[]>([]);
    const [favoriteState, setFavoriteState] = useState<FavoriteState | null>(null);
    const [pendingFavoriteIds, setPendingFavoriteIds] = useState<Set<number>>(
        () => new Set(),
    );
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const activeFavoriteState =
        isSignedIn && userId && favoriteState?.userId === userId
            ? favoriteState
            : null;
    const favoriteIds = activeFavoriteState?.ids ?? EMPTY_FAVORITE_IDS;
    const favoriteError = activeFavoriteState?.error ?? null;
    const isFavoritesLoading = Boolean(
        isAuthLoaded && isSignedIn && !activeFavoriteState,
    );

    const refresh = useCallback(async () => {
        try {
            setQuests(await questService.getAll());
            setError(null);
        } catch (loadError) {
            setError(getErrorMessage(loadError));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let isCurrent = true;

        questService.getAll()
            .then((loadedQuests) => {
                if (isCurrent) {
                    setQuests(loadedQuests);
                    setError(null);
                }
            })
            .catch((loadError: unknown) => {
                if (isCurrent) {
                    setError(getErrorMessage(loadError));
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setIsLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        let isCurrent = true;

        if (!isAuthLoaded || !isSignedIn || !userId) {
            return;
        }

        questService.getFavorites(authenticatedFetch)
            .then((favorites) => {
                if (isCurrent) {
                    setFavoriteState({
                        userId,
                        ids: new Set(favorites.map((quest) => quest.id)),
                        error: null,
                    });
                }
            })
            .catch((favoriteLoadError: unknown) => {
                if (isCurrent) {
                    setFavoriteState({
                        userId,
                        ids: new Set(),
                        error: getErrorMessage(favoriteLoadError),
                    });
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [authenticatedFetch, isAuthLoaded, isSignedIn, userId]);

    const toggleFavorite = useCallback(async (id: number) => {
        if (
            !isAuthLoaded ||
            !isSignedIn ||
            !userId ||
            isFavoritesLoading ||
            pendingFavoriteIds.has(id)
        ) {
            return;
        }

        const shouldAdd = !favoriteIds.has(id);
        setPendingFavoriteIds((currentIds) => new Set(currentIds).add(id));

        try {
            if (shouldAdd) {
                await questService.addFavorite(id, authenticatedFetch);
            } else {
                await questService.removeFavorite(id, authenticatedFetch);
            }

            setFavoriteState((currentState) => {
                if (!currentState || currentState.userId !== userId) {
                    return currentState;
                }

                const updatedIds = new Set(currentState.ids);
                if (shouldAdd) {
                    updatedIds.add(id);
                } else {
                    updatedIds.delete(id);
                }
                return { ...currentState, ids: updatedIds, error: null };
            });
        } catch (favoriteMutationError: unknown) {
            setFavoriteState((currentState) => {
                if (!currentState || currentState.userId !== userId) {
                    return currentState;
                }
                return {
                    ...currentState,
                    error: getErrorMessage(favoriteMutationError),
                };
            });
        } finally {
            setPendingFavoriteIds((currentIds) => {
                const updatedIds = new Set(currentIds);
                updatedIds.delete(id);
                return updatedIds;
            });
        }
    }, [
        authenticatedFetch,
        favoriteIds,
        isAuthLoaded,
        isSignedIn,
        isFavoritesLoading,
        pendingFavoriteIds,
        userId,
    ]);

    const createQuest = useCallback(async (quest: NewQuest) => {
        setError(null);
        try {
            const createdQuest = await questService.create(quest);
            setQuests((currentQuests) => [createdQuest, ...currentQuests]);
            return createdQuest;
        } catch (createError) {
            setError(getErrorMessage(createError));
            throw createError;
        }
    }, []);

    const updateQuestReward = useCallback(async (id: number, reward: string) => {
        setError(null);
        try {
            const updatedQuest = await questService.updateReward(id, reward);
            setQuests((currentQuests) =>
                currentQuests.map((currentQuest) =>
                    currentQuest.id === updatedQuest.id ? updatedQuest : currentQuest,
                ),
            );
            return updatedQuest;
        } catch (updateError) {
            setError(getErrorMessage(updateError));
            throw updateError;
        }
    }, []);

    const deleteQuest = useCallback(async (id: number) => {
        setError(null);
        try {
            await questService.delete(id);
            setQuests((currentQuests) =>
                currentQuests.filter((quest) => quest.id !== id),
            );
        } catch (deleteError) {
            setError(getErrorMessage(deleteError));
            throw deleteError;
        }
    }, []);

    return {
        quests,
        favoriteIds,
        pendingFavoriteIds,
        isLoading,
        isAuthLoaded,
        isSignedIn,
        isFavoritesLoading,
        error,
        favoriteError,
        refresh,
        toggleFavorite,
        createQuest,
        updateQuestReward,
        deleteQuest,
    };
}
