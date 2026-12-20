// Who is using the app. The .NET API requires sign-in; the mock API and the online demo do not.
import { createContext, useContext } from "react";

export const SessionContext = createContext({ signInRequired: false, user: null });

export function useSession() {
  const { signInRequired, user, signOut } = useContext(SessionContext);
  return {
    signedIn: signInRequired && !!user,
    user, signOut,
    isAdmin: user?.role === "Administrator",
    // Runs the installation: sees organizations, and none of their records.
    isPlatform: user?.role === "Platform administrator",
    isOwner: user?.role === "Property owner",
    // An outside person: sees only the projects they are a member of.
    isParticipant: user?.role === "Project participant",
  };
}
