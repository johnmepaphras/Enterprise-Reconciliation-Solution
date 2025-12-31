import { User } from "@/types/auth";

// Mock users for authentication simulation
export const mockUsers: Record<string, { password: string; user: User }> = {
  "admin@ixigoiq.com": {
    password: "Rr5424@tysw12345",
    user: {
      id: "usr_001",
      email: "admin@ixigoiq.com",
      name: "Sarah Chen",
      role: "admin",
      department: "Finance Operations",
      lastLoginAt: new Date().toISOString(),
    },
  },
};

// Demo credentials hint
export const demoCredentials = {
  admin: { email: "admin@ixigoiq.com", password: "Rr5424@tysw12345" },
};

// Users list for selection dropdowns
export const mockUsersList: User[] = Object.values(mockUsers).map(entry => entry.user);
