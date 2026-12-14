import { SignInButton } from "@clerk/react";
import { useQuests } from "../../hooks/useQuests";
export type { Quest } from "../../types/quest";

/**
 * Renders quests loaded through the quest hook instead of receiving app-level quest props.
 */
export function QuestBoards() {
    const {
        quests,
        favoriteIds,
        pendingFavoriteIds,
        isLoading,
        isAuthLoaded,
        isSignedIn,
        isFavoritesLoading,
        error,
        favoriteError,
        toggleFavorite,
    } = useQuests();

    if (isLoading) {
        return <p role="status">Loading quests...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <section className="quest-assignments">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">Available contracts</p>
                    <h2>Quests</h2>
                </div>
                <div className="quest-board__actions">
                    <span className="quest-count">{quests.length} quests</span>
                    {isAuthLoaded && !isSignedIn && (
                        <SignInButton mode="modal">
                            <button className="quest-sign-in">
                                Sign in to save favorites
                            </button>
                        </SignInButton>
                    )}
                </div>
            </div>

            {favoriteError && <p role="alert">{favoriteError}</p>}

            <ul className="quest-list">
                {quests.map((quest) => (
                    <li key={quest.id} className="quest-card">
                        <div className="quest-card__topline">
                            <span>{quest.location}</span>
                            <span className={`difficulty difficulty--${quest.difficulty.toLowerCase()}`}>
                                {quest.difficulty}
                            </span>
                        </div>

                        <h3>{quest.title}</h3>
                        {isSignedIn && (
                            <button
                                className="quest-favorite-button"
                                type="button"
                                aria-pressed={favoriteIds.has(quest.id)}
                                disabled={
                                    isFavoritesLoading ||
                                    pendingFavoriteIds.has(quest.id)
                                }
                                onClick={() => void toggleFavorite(quest.id)}
                            >
                                {pendingFavoriteIds.has(quest.id)
                                    ? "Saving..."
                                    : favoriteIds.has(quest.id)
                                        ? "Remove favorite"
                                        : "Add favorite"}
                            </button>
                        )}
                        <p>{quest.description}</p>

                        <div className="quest-card__footer">
                            <span>Reward</span>
                            <strong>{quest.reward}</strong>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}