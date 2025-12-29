// Ixigo IQ Brand Configuration
// Config-driven branding for white-label support

export const brandConfig = {
  name: "Ixigo IQ",
  tagline: "Enterprise Reconciliation Platform",
  description: "Reconcile financial, operational, and transactional data with precision.",
  
  // Logo settings
  logo: {
    showIcon: true,
    showWordmark: true,
  },

  // Feature flags (mock)
  features: {
    ssoEnabled: true,
    multiTenant: false,
  },

  // Support info (mock)
  support: {
    email: "support@ixigoiq.com",
  },
} as const;

export type BrandConfig = typeof brandConfig;
