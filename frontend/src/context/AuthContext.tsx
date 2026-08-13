"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { API_BASE_URL } from "../utils/api";

export interface User {
  id: number;
  name: string;
  email: string;
  role: string; // "guest", "host", or "both"
  avatar_url: string;
}

interface AuthContextType {
  currentUser: User | null;
  usersList: User[];
  isLoading: boolean;
  activeRole: "guest" | "host";
  loginAsUser: (userId: number) => void;
  toggleRole: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeRole, setActiveRole] = useState<"guest" | "host">("guest");
  const [isLoading, setIsLoading] = useState(true);

  // Fallbacks if backend is slow/offline during start
  const mockFallbackUsers: User[] = [
    {
      id: 1,
      name: "Sarah Jenkins",
      email: "sarah@stayora.com",
      role: "host",
      avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
    },
    {
      id: 2,
      name: "David Chen",
      email: "david@stayora.com",
      role: "host",
      avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
    },
    {
      id: 3,
      name: "Emily Watson",
      email: "emily@gmail.com",
      role: "guest",
      avatar_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop"
    },
    {
      id: 4,
      name: "Michael Brown",
      email: "michael@gmail.com",
      role: "guest",
      avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
    }
  ];

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/users`);
        if (res.ok) {
          const data = await res.json();
          setUsersList(data);
          // Set default logged in user as Emily (Guest) or the first user
          const defaultUser = data.find((u: any) => u.email === "emily@gmail.com") || data[0];
          setCurrentUser(defaultUser);
          setActiveRole(defaultUser.role === "host" ? "host" : "guest");
        } else {
          setUsersList(mockFallbackUsers);
          setCurrentUser(mockFallbackUsers[2]); // Emily Watson
        }
      } catch (err) {
        console.error("Failed to fetch users from backend, using fallbacks:", err);
        setUsersList(mockFallbackUsers);
        setCurrentUser(mockFallbackUsers[2]); // Emily Watson
      } finally {
        setIsLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const loginAsUser = (userId: number) => {
    const user = usersList.find((u) => u.id === userId) || null;
    if (user) {
      setCurrentUser(user);
      // Automatically toggle to host view if they are host-only, or guest otherwise
      if (user.role === "host") {
        setActiveRole("host");
      } else {
        setActiveRole("guest");
      }
    }
  };

  const toggleRole = () => {
    setActiveRole((prev) => (prev === "guest" ? "host" : "guest"));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        usersList,
        isLoading,
        activeRole,
        loginAsUser,
        toggleRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
