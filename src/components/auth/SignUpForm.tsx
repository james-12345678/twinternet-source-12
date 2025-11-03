import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { apiFetch } from "@/lib/api";
import {
  ArrowRight,
  Mail,
  User,
  Phone,
} from "lucide-react";

const SignUpForm = () => {
  const navigate = useNavigate();
  
  // Form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (!agreeToTerms) {
      setError("Please agree to the terms of service");
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiFetch('api/Auth/self-register-adult-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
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
        setIsLoading(false);
        return;
      }

      let responseData;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        try {
          responseData = await response.json();
        } catch (jsonError) {
          setError('Invalid JSON response from server.');
          setIsLoading(false);
          return;
        }
      } else {
        // Handle non-JSON responses (like HTML error pages)
        if (response.ok) {
          setSuccess("Registration successful! Please check your email for your password. Redirecting to sign in...");
          setTimeout(() => navigate("/signin"), 1500);
          setIsLoading(false);
          return;
        } else {
          setError(`Server error (${response.status}). Please contact support.`);
          setIsLoading(false);
          return;
        }
      }

      if (response.ok) {
        localStorage.setItem('pending_user_name', `${firstName} ${lastName}`.trim());
        localStorage.setItem('pending_user_email', email);
        setSuccess("Registration successful! Please check your email for your password. Redirecting to sign in...");
        setTimeout(() => navigate("/signin"), 1500);
      } else {
        // More specific error handling for different status codes
        if (response.status === 400) {
          const errorMsg = responseData?.message || responseData?.error || 'Invalid registration data. Please check all fields.';
          setError(`Bad Request: ${errorMsg}`);
        } else if (response.status === 409) {
          setError('Email already exists. Please use a different email or try signing in.');
        } else if (response.status === 422) {
          setError('Invalid data format. Please check your email and phone number.');
        } else if (response.status >= 500) {
          setError('Server error. Please try again later or contact support.');
        } else {
          setError(responseData?.message || responseData?.error || `Registration failed (${response.status}). Please try again.`);
        }
      }
    } catch (error) {
      console.error("Signup failed:", error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-1">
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

      <form onSubmit={handleSignup} className="space-y-1.5">
        <div className="space-y-0.5">
          <Label htmlFor="signupFirstName" className="text-xs font-medium">First Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="signupFirstName"
              type="text"
              placeholder="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="pl-10 h-8 text-sm border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              required
            />
          </div>
        </div>

        <div className="space-y-0.5">
          <Label htmlFor="signupLastName" className="text-xs font-medium">Last Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="signupLastName"
              type="text"
              placeholder="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="pl-10 h-8 text-sm border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              required
            />
          </div>
        </div>

        <div className="space-y-0.5">
          <Label htmlFor="signupEmail" className="text-xs font-medium">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="signupEmail"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-8 text-sm border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              autoComplete="off"
              required
            />
          </div>
        </div>

        <div className="space-y-0.5">
          <Label htmlFor="signupPhoneNumber" className="text-xs font-medium">Phone Number</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="signupPhoneNumber"
              type="tel"
              placeholder="Phone number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="pl-10 h-8 text-sm border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              required
            />
          </div>
        </div>


        <div className="flex items-center space-x-1.5">
          <Checkbox
            id="agreeToTerms"
            checked={agreeToTerms}
            onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
          />
          <Label htmlFor="agreeToTerms" className="text-xs cursor-pointer">
            I agree to{" "}
            <a href="/terms" className="text-logo-teal hover:underline">
              Terms
            </a>
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-8 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-300 disabled:cursor-not-allowed text-white text-sm font-bold shadow-2xl shadow-blue-500/50 hover:shadow-blue-400/60 transition-colors duration-150 rounded-lg border-2 border-blue-400 touch-manipulation"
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

      <div className="text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Button
          variant="link"
          onClick={() => navigate("/signin")}
          className="p-0 h-auto text-logo-teal hover:text-logo-teal/80 text-xs"
        >
          Sign in here
        </Button>
      </div>
    </div>
  );
};

export default SignUpForm;
