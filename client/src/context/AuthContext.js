import { createContext } from "react";

// The shared "box" that holds login info. The provider fills it, useAuth reads it.
export const AuthContext = createContext(null);
