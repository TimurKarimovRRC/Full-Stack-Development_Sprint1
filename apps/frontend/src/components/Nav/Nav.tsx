import { NavLink } from "react-router-dom";
import {
    Show,
    SignInButton,
    SignUpButton,
    UserButton,
} from "@clerk/react";
import "./Nav.css";

export function Nav() {
    return (
        <nav
            className="site-nav parchment"
            aria-label="Main navigation"
        >
            <NavLink
                to="/quests"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Quest Board
            </NavLink>

            <NavLink
                to="/quest-submission"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Quest Submission
            </NavLink>

            <NavLink
                to="/adventurers"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Adventurers
            </NavLink>

            <NavLink
                to="/assignments"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Quest Assignments
            </NavLink>

            <Show when="signed-out">
                <SignInButton mode="modal">
                    <button className="nav-link">
                        Sign In
                    </button>
                </SignInButton>

                <SignUpButton mode="modal">
                    <button className="nav-link">
                        Sign Up
                    </button>
                </SignUpButton>
            </Show>

            <Show when="signed-in">
                <NavLink
                    to="/assignments/my"
                    className={({ isActive }) => isActive ? "nav-link active": "nav-link"}
                    > My Assignments </NavLink>
                <UserButton />
            </Show>
        </nav>
    );
}