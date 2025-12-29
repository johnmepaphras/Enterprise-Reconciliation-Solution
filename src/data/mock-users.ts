import { User } from "@/types/auth";

// Mock users for authentication simulation
export const mockUsers: Record<string, { password: string; user: User }> = {
  "admin@ixigoiq.com": {
    password: "admin123",
    user: {
      id: "usr_001",
      email: "admin@ixigoiq.com",
      name: "Sarah Chen",
      role: "admin",
      department: "Finance Operations",
      lastLoginAt: new Date().toISOString(),
    },
  },
  "manager@ixigoiq.com": {
    password: "manager123",
    user: {
      id: "usr_002",
      email: "manager@ixigoiq.com",
      name: "Michael Torres",
      role: "manager",
      department: "Reconciliation",
      lastLoginAt: new Date().toISOString(),
    },
  },
  "analyst@ixigoiq.com": {
    password: "analyst123",
    user: {
      id: "usr_003",
      email: "analyst@ixigoiq.com",
      name: "Emily Watson",
      role: "analyst",
      department: "Data Operations",
      lastLoginAt: new Date().toISOString(),
    },
  },
  "viewer@ixigoiq.com": {
    password: "viewer123",
    user: {
      id: "usr_004",
      email: "viewer@ixigoiq.com",
      name: "James Liu",
      role: "viewer",
      department: "Compliance",
      lastLoginAt: new Date().toISOString(),
    },
  },
};

// Demo credentials hint
export const demoCredentials = {
  admin: { email: "admin@ixigoiq.com", password: "admin123" },
  manager: { email: "manager@ixigoiq.com", password: "manager123" },
  analyst: { email: "analyst@ixigoiq.com", password: "analyst123" },
  viewer: { email: "viewer@ixigoiq.com", password: "viewer123" },
};

// Users list for selection dropdowns
export const mockUsersList: User[] = Object.values(mockUsers).map(entry => entry.user);
