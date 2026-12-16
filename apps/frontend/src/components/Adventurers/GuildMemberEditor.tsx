import { useId, useState } from "react";
import type {
    GuildMember,
    GuildMemberUpdate,
    GuildReputation,
} from "../../repositories/guildLedgerRepository";

interface GuildMemberEditorProps {
    member: GuildMember;
    disabled?: boolean;
    onSave: (data: GuildMemberUpdate) => Promise<void>;
}

export function GuildMemberEditor({
    member,
    disabled = false,
    onSave,
}: GuildMemberEditorProps) {
    const notesId = useId();
    const reputationId = useId();

    const [notes, setNotes] = useState(member.notes ?? "");
    const [reputation, setReputation] = useState<GuildReputation>(
        member.reputation
    );
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const normalizedNotes = notes.trim() || null;

    const hasChanges =
        normalizedNotes !== member.notes ||
        reputation !== member.reputation;

    const isDisabled = disabled || isSaving;

    async function saveChanges() {
        if (isDisabled || !hasChanges) {
            return;
        }

        setIsSaving(true);
        setError(null);

        const data: GuildMemberUpdate = {};

        if (normalizedNotes !== member.notes) {
            data.notes = normalizedNotes;
        }

        if (reputation !== member.reputation) {
            data.reputation = reputation;
        }

        try {
            await onSave(data);
        } catch (error: unknown) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save guild member."
            );
        } finally {
            setIsSaving(false);
        }
    }

    function resetChanges() {
        setNotes(member.notes ?? "");
        setReputation(member.reputation);
        setError(null);
    }

    return (
        <div className="guild-member-editor">
            <div className="guild-editor-heading">
                <h4>Guild Record</h4>

                <span
                    className={`guild-reputation-badge reputation-${member.reputation.toLowerCase()}`}
                >
                    {member.reputation}
                </span>
            </div>

            <div className="guild-editor-field">
                <label htmlFor={notesId}>Personal Notes</label>

                <textarea
                    id={notesId}
                    value={notes}
                    maxLength={1000}
                    rows={4}
                    placeholder="Record your observations about this adventurer..."
                    disabled={isDisabled}
                    onChange={(event) => setNotes(event.target.value)}
                />

                <small className="guild-notes-counter">
                    {notes.length}/1000
                </small>
            </div>

            <div className="guild-editor-field">
                <label htmlFor={reputationId}>Guild Reputation</label>

                <select
                    id={reputationId}
                    value={reputation}
                    disabled={isDisabled}
                    onChange={(event) =>
                        setReputation(
                            event.target.value as GuildReputation
                        )
                    }
                >
                    <option value="TRUSTED">Trusted</option>
                    <option value="ELITE">Elite</option>
                    <option value="BLACKLISTED">Blacklisted</option>
                </select>
            </div>

            {error && (
                <p className="guild-editor-error" role="alert">
                    {error}
                </p>
            )}

            <div className="guild-editor-actions">
                <button
                    type="button"
                    disabled={isDisabled || !hasChanges}
                    onClick={() => void saveChanges()}
                >
                    {isSaving ? "Saving..." : "Save Changes"}
                </button>

                <button
                    type="button"
                    className="guild-reset-button"
                    disabled={isDisabled || !hasChanges}
                    onClick={resetChanges}
                >
                    Reset
                </button>
            </div>
        </div>
    );
}