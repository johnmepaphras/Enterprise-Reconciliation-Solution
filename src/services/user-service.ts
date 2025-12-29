// User Service - Mock implementation for user data

import { mockUsersList } from "@/data/mock-users";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
}

export const userService = {
  async getUsers(): Promise<UserInfo[]> {
    await delay(300);
    return mockUsersList.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
    }));
  },

  async getUserById(id: string): Promise<UserInfo | null> {
    await delay(200);
    const user = mockUsersList.find(u => u.id === id);
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    };
  },

  async getAnalysts(): Promise<UserInfo[]> {
    await delay(200);
    return mockUsersList
      .filter(u => ['admin', 'manager', 'analyst'].includes(u.role.toLowerCase()))
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
      }));
  },
};
