import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  User,
  Lock,
  Phone,
} from "lucide-react";

const AuthForm = () => {
  const { login, signup, isLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch('api/Auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          Email: email,
          Password: password,
        }),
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
          setError('Invalid JSON response from server.');
          return;
        }
      } else {
        // Handle non-JSON responses (like HTML error pages)
        if (response.ok) {
          await login(email, password);
          setSuccess("Login successful! Redirecting...");
          setTimeout(() => navigate("/train-your-twin-app"), 1000);
          return;
        } else {
          setError(`Server error (${response.status}). Please try again later.`);
          return;
        }
      }

      if (response.ok) {
        const token = responseData?.token || responseData?.accessToken || responseData?.access_token || responseData?.jwt || responseData?.data?.token || responseData?.result?.token;
        if (token) localStorage.setItem('auth_token', token);
        const nameFromServer = responseData?.name || responseData?.fullName || responseData?.full_name || [responseData?.firstName, responseData?.lastName].filter(Boolean).join(' ') || responseData?.user?.name;
        if (nameFromServer) localStorage.setItem('pending_user_name', nameFromServer);
        localStorage.setItem('pending_user_email', email);
        await login(email, password);
        setSuccess("Login successful! Redirecting...");
        setTimeout(() => navigate("/train-your-twin-app"), 1000);
      } else {
        const serverMsg = responseData?.message || responseData?.error || responseData?.title;
        setError(serverMsg || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error("Login failed:", error);
      setError('Network error. Please try again.');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (!agreeToTerms) {
      setError("Please agree to the terms of service");
      return;
    }

    try {
      const response = await apiFetch('api/Auth/self-register-adult-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phoneNumber,
        }),
      });

      if (response.status === 404) {
        setError('Registration API endpoint not found. Please contact support.');
        return;
      }

      let responseData;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        try {
          responseData = await response.json();
        } catch (jsonError) {
          setError('Invalid JSON response from server.');
          return;
        }
      } else {
        // Handle non-JSON responses (like HTML error pages)
        if (response.ok) {
          await signup(`${firstName} ${lastName}`, email, password);
          setSuccess("Registration successful! Redirecting...");
          setTimeout(() => navigate("/train-your-twin-app"), 1000);
          return;
        } else {
          setError(`Server error (${response.status}). Please contact support.`);
          return;
        }
      }

      if (response.ok) {
        localStorage.setItem('pending_user_name', `${firstName} ${lastName}`.trim());
        localStorage.setItem('pending_user_email', email);
        setSuccess("Registration successful! Please check your email for your password.");
        setTimeout(() => navigate("/signin"), 1500);
      } else {
        setError(responseData.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error("Signup failed:", error);
      setError('Network error. Please try again.');
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2 bg-gray-100 p-1 rounded-lg mb-4">
        <TabsTrigger value="login" className="text-sm font-bold text-gray-600 hover:text-white data-[state=active]:bg-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-cyan-500/50 transition-colors duration-150 min-h-[44px] touch-manipulation">Sign In</TabsTrigger>
        <TabsTrigger value="signup" className="text-sm font-bold text-gray-600 hover:text-white data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-blue-500/50 transition-colors duration-150 min-h-[44px] touch-manipulation">Sign Up</TabsTrigger>
      </TabsList>
      
      {/* Error and Success Messages */}
      {error && (
        <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg">
          {success}
        </div>
      )}

      <TabsContent value="login" className="space-y-3 sm:space-y-4">
        <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="loginEmail" className="text-xs sm:text-sm font-medium">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="loginEmail"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="loginPassword" className="text-xs sm:text-sm font-medium">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="loginPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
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
            <div className="flex items-center space-x-2">
              <Checkbox
                id="rememberMe"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <Label htmlFor="rememberMe" className="text-xs sm:text-sm cursor-pointer">
                Remember me
              </Label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 sm:h-12 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-bold shadow-2xl shadow-cyan-500/50 hover:shadow-cyan-400/60 transition-colors duration-150 rounded-lg border-2 border-cyan-400 touch-manipulation"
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
      </TabsContent>

      <TabsContent value="signup" className="space-y-3 sm:space-y-4">
        <form onSubmit={handleSignup} className="space-y-3 sm:space-y-4">
          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="signupFirstName" className="text-xs sm:text-sm font-medium">First Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signupFirstName"
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
                required
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="signupLastName" className="text-xs sm:text-sm font-medium">Last Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signupLastName"
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
                required
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="signupEmail" className="text-xs sm:text-sm font-medium">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signupEmail"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
                required
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="signupPhoneNumber" className="text-xs sm:text-sm font-medium">Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signupPhoneNumber"
                type="tel"
                placeholder="Phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
                required
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="signupPassword" className="text-xs sm:text-sm font-medium">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="signupPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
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

          <div className="space-y-1 sm:space-y-2">
            <Label htmlFor="confirmPassword" className="text-xs sm:text-sm font-medium">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10 h-11 sm:h-12 text-sm sm:text-base border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
                required
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="agreeToTerms"
              checked={agreeToTerms}
              onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
            />
            <Label htmlFor="agreeToTerms" className="text-xs sm:text-sm cursor-pointer">
              I agree to{" "}
              <a href="/terms" className="text-logo-teal hover:underline">
                Terms
              </a>
            </Label>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 sm:h-12 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-300 disabled:cursor-not-allowed text-white text-sm sm:text-base font-bold shadow-2xl shadow-blue-500/50 hover:shadow-blue-400/60 transition-colors duration-150 rounded-lg border-2 border-blue-400 touch-manipulation"
          >
            <span className="flex items-center justify-center gap-2 w-full">
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4 flex-shrink-0" />
                </>
              )}
            </span>
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  );
};

export default AuthForm;
