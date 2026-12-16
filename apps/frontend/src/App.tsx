import {
    BrowserRouter,
    Navigate,
    Outlet,
    Route,
    Routes,
} from "react-router-dom";

import { Adventurers } from "./components/Adventurers/Adventurers";
import { Layout } from "./components/Layout/Layout";
import { QuestBoards } from "./components/Quests/Quests";
import { QuestSubmission } from "./components/QuestSubmission/QuestSubmission";
import { QuestAssignmentPage } from "./pages/QuestAssignmentPage/QuestAssignmentPage";
import { LoginPage } from "./pages/LoginPage/LoginPage";

import "./App.css";

export function App() {
    const members = [
        "Timur Karimov",
        "Aum Mistry",
        "Mackinley Wanless",
    ];

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<LoginPage />}
                />

                <Route
                    path="/sign-up"
                    element={<LoginPage mode="sign-up" />}
                />

                <Route
                    element={
                        <Layout
                            title="Fantasy Quest Board"
                            members={members}
                        >
                            <Outlet />
                        </Layout>
                    }
                >
                    <Route
                        path="/quests"
                        element={<QuestBoards />}
                    />

                    <Route
                        path="/quest-submission"
                        element={<QuestSubmission />}
                    />

                    <Route
                        path="/adventurers"
                        element={<Adventurers />}
                    />

                    <Route
                        path="/assignments"
                        element={<QuestAssignmentPage />}
                    />

                    <Route
                        path="/assignments/my"
                        element={<QuestAssignmentPage myOnly/>}
                    />
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}