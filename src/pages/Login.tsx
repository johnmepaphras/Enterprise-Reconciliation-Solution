import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/brand/Logo";
import { brandConfig } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle, KeyRound } from "lucide-react";
import { demoCredentials } from "@/data/mock-users";
import { z } from "zod";

// Input validation schema
const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error, isAuthenticated, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  // Clear errors when inputs change
  useEffect(() => {
    if (error) clearError();
    if (validationError) setValidationError(null);
  }, [email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validate input
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setValidationError(result.error.errors[0].message);
      return;
    }

    try {
      await login({ email: result.data.email, password: result.data.password });
    } catch {
      // Error is handled by auth context
    }
  };

  const handleDemoLogin = (role: keyof typeof demoCredentials) => {
    const creds = demoCredentials[role];
    setEmail(creds.email);
    setPassword(creds.password);
  };

  const displayError = validationError || error;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8 animate-fade-up">
          {/* Logo & Branding */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <Logo size="lg" />
            </div>
            <p className="text-muted-foreground text-sm">
              {brandConfig.tagline}
            </p>
          </div>

          {/* Login Card */}
          <Card className="shadow-enterprise-lg border-border/50">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Error Alert */}
                {displayError && (
                  <Alert variant="destructive" className="animate-fade-in">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{displayError}</AlertDescription>
                  </Alert>
                )}

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    autoComplete="email"
                    className="h-11"
                  />
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    autoComplete="current-password"
                    className="h-11"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-11"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>

                {/* SSO Separator */}
                {brandConfig.features.ssoEnabled && (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <Separator className="w-full" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                          Or continue with
                        </span>
                      </div>
                    </div>

                    {/* SSO Button (UI Placeholder) */}
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full h-11"
                      disabled={isLoading}
                      onClick={() => {
                        // SSO is UI placeholder only
                      }}
                    >
                      <KeyRound className="mr-2 h-4 w-4" />
                      Enterprise SSO
                    </Button>
                  </>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Demo Credentials */}
          <Card className="border-dashed border-border/70 bg-muted/30">
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground text-center mb-3">
                Demo Accounts (click to populate)
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {(Object.keys(demoCredentials) as Array<keyof typeof demoCredentials>).map(
                  (role) => (
                    <Button
                      key={role}
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs capitalize"
                      onClick={() => handleDemoLogin(role)}
                      disabled={isLoading}
                    >
                      {role}
                    </Button>
                  )
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} {brandConfig.name}. All rights reserved.</p>
      </footer>
    </div>
  );
}
