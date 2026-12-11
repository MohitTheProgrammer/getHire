
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";

import type {
  CompanyDetails,
  UserPreferences,
  UserNotifications,
  SettingsUser,
} from "../services/settingsService";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  role: "admin" | "recruiter";
  avatar: string;
  companyDetails?: CompanyDetails;
  preferences?: UserPreferences;
  notifications?: UserNotifications;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  updateUser: (updatedUser: Partial<AuthUser>) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    company: string,
  ) => Promise<void>;
  logout: () => void;
}

interface AuthResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("gethire_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<{ user: SettingsUser }>("/auth/me");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("gethire_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, []);

  const updateUser = (updatedUser: Partial<AuthUser>) => {
    setUser((previous) =>
      previous ? { ...previous, ...updatedUser } : previous,
    );
  };

  const login = async (email: string, password: string) => {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    localStorage.setItem("gethire_token", response.data.token);
    setUser(response.data.user);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    company: string,
  ) => {
    const response = await api.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
      company,
    });

    localStorage.setItem("gethire_token", response.data.token);
    setUser(response.data.user);
  };

  const logout = () => {
    localStorage.removeItem("gethire_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        updateUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
