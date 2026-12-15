import { useState } from "react";
import { SignInButton } from "@clerk/react";
import { useQuests } from "../../hooks/useQuests";
import type { QuestDifficulty } from "../../types/quest";
export type { Quest } from "../../types/quest";

type FavoriteFilter = "all" | "favorites";
type DifficultyFilter = "All" | QuestDifficulty;

function getGoldRewardAmount(reward: string): number | null {
    const match = /^(\d+(?:\.\d+)?)\s+gold$/i.exec(reward.trim());
    return match ? Number(match[1]) : null;
}

/**
 * Renders quests loaded through the quest hook instead of receiving app-level quest props.
 */
export function QuestBoards() {
    const [favoriteFilter, setFavoriteFilter] = useState<FavoriteFilter>("all");
    const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("All");
    const [minimumGold, setMinimumGold] = useState("");
    const [maximumGold, setMaximumGold] = useState("");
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

    const minimumGoldAmount = minimumGold === "" ? null : Number(minimumGold);
    const maximumGoldAmount = maximumGold === "" ? null : Number(maximumGold);
    const isGoldRangeInvalid =
        minimumGoldAmount !== null &&
        maximumGoldAmount !== null &&
        minimumGoldAmount > maximumGoldAmount;
    const visibleQuests = quests.filter((quest) => {
        if (
            isSignedIn &&
            favoriteFilter === "favorites" &&
            !favoriteIds.has(quest.id)
        ) {
            return false;
        }

        if (
            difficultyFilter !== "All" &&
            quest.difficulty !== difficultyFilter
        ) {
            return false;
        }

        if (minimumGoldAmount !== null || maximumGoldAmount !== null) {
            const goldAmount = getGoldRewardAmount(quest.reward);
            if (
                goldAmount === null ||
                (minimumGoldAmount !== null && goldAmount < minimumGoldAmount) ||
                (maximumGoldAmount !== null && goldAmount > maximumGoldAmount)
            ) {
                return false;
            }
        }

        return true;
    });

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
                    <span className="quest-count">
                        {visibleQuests.length} of {quests.length} quests
                    </span>
                    {isAuthLoaded && !isSignedIn && (
                        <SignInButton mode="modal">
                            <button className="quest-sign-in">
                                Sign in to save favorites
                            </button>
                        </SignInButton>
                    )}
                </div>
            </div>

            <div className="quest-filters" role="group" aria-label="Filter quests">
                {isSignedIn && (
                    <label>
                        Favorites
                        <select
                            value={favoriteFilter}
                            onChange={(event) => {
                                const value = event.currentTarget.value;
                                if (value === "all" || value === "favorites") {
                                    setFavoriteFilter(value);
                                }
                            }}
                            disabled={isFavoritesLoading}
                        >
                            <option value="all">All quests</option>
                            <option value="favorites">My favorites</option>
                        </select>
                    </label>
                )}

                <label>
                    Difficulty
                    <select
                        value={difficultyFilter}
                        onChange={(event) => {
                            const value = event.currentTarget.value;
                            if (
                                value === "All" ||
                                value === "Easy" ||
                                value === "Medium" ||
                                value === "Hard" ||
                                value === "Expert"
                            ) {
                                setDifficultyFilter(value);
                            }
                        }}
                    >
                        <option value="All">All difficulties</option>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                        <option value="Expert">Expert</option>
                    </select>
                </label>

                <label>
                    Minimum gold
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={minimumGold}
                        onChange={(event) => setMinimumGold(event.currentTarget.value)}
                    />
                </label>

                <label>
                    Maximum gold
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={maximumGold}
                        onChange={(event) => setMaximumGold(event.currentTarget.value)}
                    />
                </label>
            </div>

            {favoriteError && <p role="alert">{favoriteError}</p>}

            <ul className="quest-list">
                {visibleQuests.map((quest) => (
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
            {isGoldRangeInvalid ? (
                <p role="alert">Minimum gold cannot exceed maximum gold.</p>
            ) : visibleQuests.length === 0 ? (
                <p role="status">No quests match the selected filters.</p>
            ) : null}
        </section>
    );
}