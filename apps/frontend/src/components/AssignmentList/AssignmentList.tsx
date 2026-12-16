import type { Assignment } from "../../types/assignments";
import type { Adventurer } from "../../types/adventurer";
import type { Quest } from "../Quests/Quests";
import "./AssignmentList.css";

interface AssignmentListProps {
    adventurers: Adventurer[];
    quests: Quest[];
    assignments: Assignment[];
    removeAssignment?: (id: number) => Promise<void>;
    completeAssignment?: (id: number) => Promise<void>;
}

export function AssignmentList({
    adventurers,
    quests,
    assignments,
    removeAssignment,
    completeAssignment
}: AssignmentListProps) {

    const getAdventurerName = (id: number) =>
        adventurers.find((a) => a.id === id)?.name ?? "Unknown adventurer";

    const getQuestTitle = (id: number) =>
        quests.find((q) => q.id === id)?.title ?? "Unknown quest";

    if (assignments.length === 0) {
        return (
            <section className="assignment-list">
                <h3>Current Assignments</h3>
                <p className="assignment-list__empty">
                    {removeAssignment
                        ? "No quests assigned yet. Use the form above to assign one."
                        : "No public assignments available."}
                </p>
            </section>
        );
    }

    return (
        <section className="assignment-list">
            <h3>Current Assignments</h3>

            <ul className="assignment-list__items">
                {assignments.map((assignment) => (
                    <li key={assignment.id} className="assignment-list__item">
                        <div className="assignment-list__info">
                            <p className="assignment-list__title">
                                <strong>
                                    {getAdventurerName(assignment.adventurerId)}
                                </strong>
                                {" -> "}
                                {getQuestTitle(assignment.questId)}
                            </p>

                            <p className="assignment-list__meta">
                                <span
                                    className={
                                        "assignment-list__status assignment-list__status--" +
                                        assignment.status.toLowerCase().replace("_", "-")
                                    }
                                >
                                    {assignment.status}
                                </span>

                                {" Due "}

                                <time dateTime={assignment.dueDate}>
                                    {assignment.dueDate}
                                </time>
                            </p>
                        </div>

                        {completeAssignment && assignment.status === "IN_PROGRESS" && (
                            <button
                                type="button"
                                className="assignment-list__complete"
                                onClick={() => completeAssignment(assignment.id)}
                                style={{
                                    marginRight: "10px",
                                    padding: "5px 10px",
                                    cursor: "pointer",
                                    backgroundColor: "#4CAF50",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "4px"
                                }}
                            >
                                Complete
                            </button>
                        )}

                        {removeAssignment && (
                            <button
                                type="button"
                                className="assignment-list__remove"
                                onClick={() => removeAssignment(assignment.id)}
                                aria-label={`Remove assignment of ${getQuestTitle(
                                    assignment.questId
                                )} to ${getAdventurerName(assignment.adventurerId)}`}
                            >
                                X
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}