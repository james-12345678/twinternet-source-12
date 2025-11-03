import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail } from "lucide-react";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  setEmail: (email: string) => void;
}

const ForgotPasswordModal = ({ isOpen, onClose, email, setEmail }: ForgotPasswordModalProps) => {
  const [forgotPasswordStep, setForgotPasswordStep] = useState(1);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotPasswordStep === 1) {
      alert(`Reset code sent to ${email}! Check your email.`);
      setForgotPasswordStep(2);
    } else if (forgotPasswordStep === 2) {
      if (!resetCode) {
        alert("Please enter the reset code");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        alert("Passwords don't match");
        return;
      }
      alert("Password reset successfully! Please sign in with your new password.");
      handleClose();
    }
  };

  const handleClose = () => {
    setForgotPasswordStep(1);
    setResetCode("");
    setNewPassword("");
    setConfirmNewPassword("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-sm border-2 border-logo-teal/30 bg-card shadow-2xl">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-lg font-bold text-logo-teal">
            {forgotPasswordStep === 1 ? "Reset Password" : "Enter Reset Code"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleForgotPassword} className="space-y-4">
            {forgotPasswordStep === 1 ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resetEmail" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="resetEmail"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11 border-2 border-logo-teal/40 focus:border-logo-teal focus:ring-logo-teal/20"
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  We'll send a reset code to your email address.
                </p>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resetCode" className="text-sm font-medium">
                    Reset Code
                  </Label>
                  <Input
                    id="resetCode"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="h-11 border-2 border-logo-teal/40 focus:border-logo-teal focus:ring-logo-teal/20 text-center font-mono"
                    maxLength={6}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium">
                    New Password
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 border-2 border-logo-blue/40 focus:border-logo-blue focus:ring-logo-blue/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword" className="text-sm font-medium">
                    Confirm New Password
                  </Label>
                  <Input
                    id="confirmNewPassword"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="h-11 border-2 border-logo-blue/40 focus:border-logo-blue focus:ring-logo-blue/20"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Check your email for the reset code sent to {email}
                </p>
              </>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1 h-11 border-2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-11 bg-logo-teal hover:bg-logo-teal/90 text-white font-bold"
              >
                {forgotPasswordStep === 1 ? "Send Code" : "Reset Password"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPasswordModal;
