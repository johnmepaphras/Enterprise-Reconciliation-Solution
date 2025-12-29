import { LoginCredentials, User } from "@/types/auth";
import { mockUsers } from "@/data/mock-users";

// Simulated network delay
const MOCK_DELAY = 800;

// Storage key for session persistence
const AUTH_STORAGE_KEY = "ixigo_iq_session";

// Mock authentication service
// This abstraction allows easy replacement with real backend later

export const authService = {
  /**
   * Authenticate user with credentials
   * Returns user object on success, throws on failure
   */
  async login(credentials: LoginCredentials): Promise<User> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY));

    const email = credentials.email.toLowerCase().trim();
    const mockEntry = mockUsers[email];

    if (!mockEntry) {
      throw new Error("Invalid email or password");
    }

    if (mockEntry.password !== credentials.password) {
      throw new Error("Invalid email or password");
    }

    // Update last login timestamp
    const user: User = {
      ...mockEntry.user,
      lastLoginAt: new Date().toISOString(),
    };

    // Persist session
    this.persistSession(user);

    return user;
  },

  /**
   * End user session
   */
  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    this.clearSession();
  },

  /**
   * Check for existing session
   */
  async getSession(): Promise<User | null> {
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const user = JSON.parse(stored) as User;
        return user;
      }
    } catch {
      this.clearSession();
    }
    
    return null;
  },

  /**
   * Persist session to storage
   */
  persistSession(user: User): void {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  },

  /**
   * Clear stored session
   */
  clearSession(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  },
};
