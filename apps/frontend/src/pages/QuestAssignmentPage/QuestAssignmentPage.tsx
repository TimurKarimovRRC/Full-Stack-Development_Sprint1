import { useAssignments } from "../../hooks/useAssignments";
import { QuestAssignmentForm } from "../../components/QuestAssignmentForm/QuestAssignmentForm";
import { AssignmentList } from "../../components/AssignmentList/AssignmentList";
import "./QuestAssignmentPage.css";

/**
 * QuestAssignmentPage
 * The main feature page for managing quest assignments.
 * It utilizes the `useAssignments` hook to fetch data and handle state,
 * passing the data and action handlers down to the form and list components.
 */


export function QuestAssignmentPage ({myOnly = false}: {myOnly?: boolean}){

    const { assignments, myAssignments, quests, adventurers, isLoading, isSignedIn,
        addAssignment, removeAssignment, completeAssignment} = useAssignments();

    if (isLoading) 
        return <p>Loading Assignments...</p>;

    if (myOnly && !isSignedIn) {
        return <p>Please Sign In to view your assignments.</p>
    }

    const visibleAssignment = myOnly ? myAssignments : assignments;

    return (

        <section className="quest-assignment-page">
            <h2>{myOnly ? "My Quest Assignments": "Quest Assignments"}</h2>
            <p className="quest-assignment-page__intro">
                {myOnly
                    ? "Assignments you have created and completed."
                    : "Choose an adventurer and a quest below to assign a task."}
            </p>

            <QuestAssignmentForm
                adventurers={adventurers}
                quests={quests}
                addAssignment={addAssignment}
            />

            <AssignmentList
                adventurers={adventurers}
                quests={quests}
                assignments={visibleAssignment}
                removeAssignment={removeAssignment}
                completeAssignment={completeAssignment}
            />
        </section>    
    );
}