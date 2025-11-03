import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
} from "lucide-react";

const SignInForm = () => {
  const { login, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [email, setEmail] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('pending_user_email') ||
        localStorage.getItem('remember_email') ||
        ''
      );
    } catch (e) {
      return '';
    }
  });
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try { return !!localStorage.getItem('remember_email'); } catch { return false; }
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // If AuthProvider already has a user and email empty, prefill
  useEffect(() => {
    try {
      if (!email && user?.email) setEmail(user.email);
      const pending = localStorage.getItem('pending_user_email');
      if (pending && pending !== email) setEmail(pending);
    } catch (e) {}
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const requestBody = {
        Email: email,
        Password: password,
      };

      const response = await apiFetch('api/Auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (response.status === 404) {
        setError('API endpoint not found. Please contact support.');
        return;
      }

      let responseData;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        try {
          responseData = await response.json();
        } catch (jsonError) {
          // JSON parse failed — attempt to read raw text and surface meaningful message
          let textBody: string | null = null;
          try { textBody = await response.text(); } catch (e) { textBody = null; }
          if (textBody) {
            responseData = { message: textBody } as any;
          } else {
            // If we cannot read any body, surface a generic message but do not crash
            responseData = { message: 'Invalid JSON response from server.' } as any;
          }
        }
      } else {
        // Handle non-JSON responses (like HTML error pages)
        let textBody: string | null = null;
        try { textBody = await response.text(); } catch (e) { textBody = null; }
        if (response.ok) {
          // If server returned OK but non-JSON, proceed to login as best-effort
          await login(email, password);
          setSuccess("Login successful! Redirecting...");
          navigate("/train-your-twin-app");
          return;
        } else {
          const fallbackMsg = textBody ? textBody : `Server error (${response.status}). Please try again later.`;
          setError(fallbackMsg);
          return;
        }
      }

      if (response.ok) {
        const token = responseData?.token || responseData?.accessToken || responseData?.access_token || responseData?.jwt || responseData?.data?.token || responseData?.result?.token;
        if (token) localStorage.setItem('auth_token', token);
        const nameFromServer = responseData?.name || responseData?.fullName || responseData?.full_name || [responseData?.firstName, responseData?.lastName].filter(Boolean).join(' ') || responseData?.user?.name;
        if (nameFromServer) localStorage.setItem('pending_user_name', nameFromServer);
        localStorage.setItem('pending_user_email', email);
        // Persist remembered email if asked
        try {
          if (rememberMe) localStorage.setItem('remember_email', email);
          else localStorage.removeItem('remember_email');
        } catch (e) {}
        await login(email, password);
        setSuccess("Login successful! Redirecting...");
        navigate("/train-your-twin-app");
      } else {
        const serverMsg = responseData?.message || responseData?.error || responseData?.title;
        if (response.status === 400) {
          setError(serverMsg ? `Bad Request: ${serverMsg}` : 'Invalid request format. Please check your credentials.');
        } else if (response.status === 401) {
          setError(serverMsg || 'Invalid credentials. Please check your email and password.');
        } else if (response.status === 403) {
          setError(serverMsg || 'Access forbidden. Your account may be disabled.');
        } else if (response.status >= 500) {
          setError(serverMsg || 'Server error. Please try again later or contact support.');
        } else {
          setError(serverMsg || `Login failed (${response.status}). Please try again.`);
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="space-y-2">
      {/* Error and Success Messages */}
      {error && (
        <div className="mb-2 p-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-2 p-2 text-xs text-green-600 bg-green-50 border border-green-200 rounded-lg">
          {success}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-1.5">
        <div className="space-y-1">
          <Label htmlFor="loginEmail" className="text-xs font-medium">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="loginEmail"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-9 sm:h-10 text-sm border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              autoComplete="off"
              required
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="loginPassword" className="text-xs font-medium">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="loginPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 h-9 sm:h-10 text-sm border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent min-w-[44px]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
            />
            <Label htmlFor="rememberMe" className="text-xs cursor-pointer">
              Remember me
            </Label>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-9 sm:h-10 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-300 disabled:cursor-not-allowed text-white text-sm font-bold shadow-2xl shadow-cyan-500/50 hover:shadow-cyan-400/60 transition-colors duration-150 rounded-lg border-2 border-cyan-400 touch-manipulation"
        >
          <span className="flex items-center justify-center gap-2 w-full">
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4 flex-shrink-0" />
              </>
            )}
          </span>
        </Button>
      </form>

      <div className="text-center text-xs text-muted-foreground">
        Don't have an account?{" "}
        <Button
          variant="link"
          onClick={() => navigate("/signup")}
          className="p-0 h-auto text-logo-teal hover:text-logo-teal/80 text-xs"
        >
          Sign up here
        </Button>
      </div>
    </div>
  );
};

export default SignInForm;
