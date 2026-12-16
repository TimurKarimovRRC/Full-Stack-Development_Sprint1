import { SignIn, SignUp, useAuth } from "@clerk/react";
import { Link, Navigate } from "react-router-dom";
import "./LoginPage.css";

interface LoginPageProps {
    mode?: "sign-in" | "sign-up";
}

export function LoginPage({ mode = "sign-in" }: LoginPageProps) {
    const { isLoaded, isSignedIn } = useAuth();

    if (!isLoaded) {
        return null;
    }

    if (isSignedIn) {
        return <Navigate to="/quests" replace />;
    }

    const appearance = {
        variables: {
            colorPrimary: "#65251c",
            colorPrimaryForeground: "#f1deb9",
            colorBackground: "#f1deb9",
            colorForeground: "#352114",
            colorInput: "#f8e8c5",
            colorInputForeground: "#352114",
            colorBorder: "#9b713b",
            colorMutedForeground: "#76501f",
            fontFamily: "Georgia, Times New Roman, serif",
            fontFamilyButtons: "Georgia, Times New Roman, serif",
            borderRadius: "4px",
        },
        elements: {
            rootBox: "guild-auth-root",
            cardBox: "guild-auth-card",
            card: "guild-auth-content",
            headerTitle: "guild-auth-title",
            formButtonPrimary: "guild-primary-button",
            formFieldInput: "guild-input",
            socialButtonsBlockButton: "guild-social-button",
            footerActionLink: "guild-footer-link",
        },
    };

    return (
        <main className="login-page">
            <header className="guild-heading">
                <p className="guild-eyebrow">
                    The Adventurers’ Guild
                </p>

                <h1>Fantasy Quest Board</h1>

                <div className="guild-divider" aria-hidden="true">
                    <span />
                    ✦
                    <span />
                </div>

                <p className="guild-motto">
                    Every great adventure begins with a choice.
                </p>
            </header>

            <section
                className="guild-auth"
                aria-label="Authentication"
            >
                {mode === "sign-in" ? (
                    <SignIn
                        routing="hash"
                        signUpUrl="/sign-up"
                        forceRedirectUrl="/quests"
                        appearance={appearance}
                    />
                ) : (
                    <SignUp
                        routing="hash"
                        signInUrl="/"
                        forceRedirectUrl="/quests"
                        appearance={appearance}
                    />
                )}
            </section>

            <Link to="/quests" className="guild-guest-button">
                Continue as Guest
            </Link>

            <p className="guild-footer">
                Your adventure awaits, traveler.
            </p>
        </main>
    );
}