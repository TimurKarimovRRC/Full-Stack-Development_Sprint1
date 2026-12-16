import { useAssignments } from "../../hooks/useAssignments";
import { QuestAssignmentForm } from "../../components/QuestAssignmentForm/QuestAssignmentForm";
import { AssignmentList } from "../../components/AssignmentList/AssignmentList";
import "./QuestAssignmentPage.css";

export function QuestAssignmentPage({ myOnly = false }: { myOnly?: boolean }) {

    const {
        assignments,
        myAssignments,
        quests,
        adventurers,
        isLoading,
        isSignedIn,
        addAssignment,
        removeAssignment,
        completeAssignment
    } = useAssignments();

    if (isLoading) {
        return <p>Loading Assignments...</p>;
    }

    if (myOnly && !isSignedIn) {
        return <p>Please Sign In to view your assignments.</p>;
    }

    const visibleAssignments = myOnly ? myAssignments : assignments;
    const canManage = myOnly && isSignedIn === true;

    return (
        <section className="quest-assignment-page">
            <h2>{myOnly ? "My Quest Assignments" : "Quest Assignments"}</h2>

            <p className="quest-assignment-page__intro">
                {myOnly
                    ? "Create and manage your own quest assignments."
                    : isSignedIn
                        ? "Browse public assignments. Open My Assignments to manage your own."
                        : "Browse public assignments. Sign in to create your own."}
            </p>

            {canManage && (
                <QuestAssignmentForm
                    adventurers={adventurers}
                    quests={quests}
                    addAssignment={addAssignment}
                />
            )}

            <AssignmentList
                adventurers={adventurers}
                quests={quests}
                assignments={visibleAssignments}
                removeAssignment={canManage ? removeAssignment : undefined}
                completeAssignment={canManage ? completeAssignment : undefined}
            />
        </section>
    );
}