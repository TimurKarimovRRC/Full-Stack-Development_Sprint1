import { useState } from "react";
import { useAuth } from "@clerk/react";
import { useAdventurers } from "../../hooks/useAdventurers";
import { useGuildLedger } from "../../hooks/useGuildLedger";
import type { GuildMemberUpdate } from "../../repositories/guildLedgerRepository";
import {
    AdventurersForm,
    AdventurerCard,
} from "../AdventurersForm/AdventurersForm";
import { GuildMemberEditor } from "./GuildMemberEditor";
import "./Adventurers.css";

export function Adventurers() {
    const { userId, isSignedIn } = useAuth();

    return (
        <AdventurersContent
            key={isSignedIn ? userId : "guest"}
        />
    );
}

function AdventurersContent() {
    const {
        adventurers,
        error,
        addAdventurer,
        updateAdventurer,
        removeAdventurer,
    } = useAdventurers();

    const {
        guild,
        isSignedIn,
        isLoading,
        error: guildError,
        recruitAdventurer,
        dismissAdventurer,
        updateGuildMember,
        isRecruited,
        refreshGuild,
    } = useGuildLedger();

    const [showMyGuild, setShowMyGuild] = useState(false);
    const [pendingId, setPendingId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    async function toggleGuildMember(adventurerId: number) {
        if (!isSignedIn || isLoading || guildError || pendingId !== null) {
            return;
        }

        setPendingId(adventurerId);
        setActionError(null);

        try {
            if (isRecruited(adventurerId)) {
                await dismissAdventurer(adventurerId);
            } else {
                await recruitAdventurer(adventurerId);
            }
        } catch (error: unknown) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Unable to update guild."
            );
        } finally {
            setPendingId(null);
        }
    }

    async function saveGuildMember(
        adventurerId: number,
        data: GuildMemberUpdate
    ) {
        if (!isSignedIn || isLoading || guildError || pendingId !== null) {
            throw new Error("Guild is currently unavailable.");
        }

        setPendingId(adventurerId);
        setActionError(null);

        try {
            await updateGuildMember(adventurerId, data);
        } finally {
            setPendingId(null);
        }
    }

    if (adventurers === null) {
        if (error) return <p role="alert">{error}</p>;

        return <p role="status">Loading adventurers...</p>;
    }

    const myGuildView = Boolean(isSignedIn && showMyGuild);

    const visibleAdventurers = myGuildView
        ? adventurers.filter((adventurer) =>
              isRecruited(adventurer.id)
          )
        : adventurers;

    const guildActionsDisabled =
        isLoading ||
        Boolean(guildError) ||
        pendingId !== null;

    return (
        <section className={`adventurers${myGuildView ? " guild-view" : ""}`}>
            <h2>
                {myGuildView
                    ? "Guild Master's Ledger"
                    : "Adventurers"}
            </h2>

            {isSignedIn && (
                <div className="guild-toolbar">
                    <button
                        type="button"
                        className={!myGuildView ? "guild-tab-active" : ""}
                        aria-pressed={!myGuildView}
                        onClick={() => setShowMyGuild(false)}
                    >
                        All Adventurers
                    </button>

                    <button
                        type="button"
                        className={myGuildView ? "guild-tab-active" : ""}
                        aria-pressed={myGuildView}
                        onClick={() => setShowMyGuild(true)}
                    >
                        My Guild ({guild.length})
                    </button>
                </div>
            )}

            {!myGuildView && (
                <AdventurersForm onAdd={addAdventurer} />
            )}

            <p>
                {myGuildView
                    ? `Guild members: ${visibleAdventurers.length}`
                    : `Total adventurers: ${adventurers.length}`}
            </p>

            {error && <p role="alert">{error}</p>}

            {isSignedIn && guildError && (
                <div role="alert">
                    <p>{guildError}</p>

                    <button
                        type="button"
                        onClick={refreshGuild}
                        disabled={isLoading}
                    >
                        Retry
                    </button>
                </div>
            )}

            {actionError && <p role="alert">{actionError}</p>}

            {isSignedIn && isLoading && (
                <p role="status">Loading guild...</p>
            )}

            {myGuildView &&
                !isLoading &&
                !guildError &&
                visibleAdventurers.length === 0 && (
                    <div className="guild-empty">
                        <h3>Your guild awaits its heroes</h3>

                        <p>
                            Recruit adventurers to begin building
                            your legendary guild.
                        </p>

                        <button
                            type="button"
                            onClick={() => setShowMyGuild(false)}
                        >
                            Find Adventurers
                        </button>
                    </div>
                )}

            <ul>
                {visibleAdventurers.map((adventurer) => {
                    const member = guild.find(
                        (entry) =>
                            entry.adventurerId === adventurer.id
                    );

                    return (
                        <AdventurerCard
                            key={adventurer.id}
                            name={adventurer.name}
                            characterClass={adventurer.characterClass}
                            onSaveClass={(newClass) =>
                                updateAdventurer(adventurer.id, {
                                    name: adventurer.name,
                                    characterClass: newClass,
                                })
                            }
                            onRemove={async () => {
                                const removed = await removeAdventurer(
                                    adventurer.id
                                );

                                if (removed && isSignedIn) {
                                    refreshGuild();
                                }
                            }}
                            guildAction={
                                isSignedIn
                                    ? {
                                          recruited: Boolean(member),
                                          disabled: guildActionsDisabled,
                                          onToggle: () => {
                                              void toggleGuildMember(
                                                  adventurer.id
                                              );
                                          },
                                      }
                                    : undefined
                            }
                        >
                            {myGuildView && member && (
                                <GuildMemberEditor
                                    member={member}
                                    disabled={guildActionsDisabled}
                                    onSave={(data) =>
                                        saveGuildMember(
                                            adventurer.id,
                                            data
                                        )
                                    }
                                />
                            )}
                        </AdventurerCard>
                    );
                })}
            </ul>
        </section>
    );
}