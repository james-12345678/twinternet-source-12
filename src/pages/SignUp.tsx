import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SignUpForm from "@/components/auth/SignUpForm";
import { ArrowLeft } from "lucide-react";

const SignUp = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 flex flex-col p-2 sm:p-4 md:items-center md:justify-center">
      {/* Back Button and Logo */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="text-muted-foreground hover:text-foreground hover:bg-logo-teal/10 min-h-[44px] min-w-[44px] px-3 py-2 text-xs sm:text-sm z-20 transition-colors duration-100"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 mr-0 sm:mr-2 flex-shrink-0" />
          <span className="sr-only sm:not-sr-only sm:inline">Back</span>
        </Button>
      </div>

      <Card className="w-full max-w-xs sm:max-w-sm mx-auto border-2 border-transparent bg-gradient-to-r from-logo-teal/30 via-logo-blue/30 to-logo-teal/30 p-[2px] rounded-lg shadow-2xl shadow-logo-teal/20">
        <div className="bg-card rounded-[6px] h-full w-full">
          <CardHeader className="text-center px-3 pt-3 pb-1 sm:px-4 sm:pt-4 sm:pb-1.5">
            <div className="flex items-center justify-center gap-1">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F4a7a6514fd9745e39ed72bb4e2406e93%2Fc431444156984e9699826882fee07f4a?format=webp&width=800"
                alt="Anansi AI"
                className="h-8 w-8 sm:h-10 sm:w-10"
              />
              <CardTitle className="text-sm bg-gradient-to-r from-logo-teal to-logo-blue bg-clip-text text-transparent">
                Join Anansi AI
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="px-3 pt-0.5 pb-2 sm:px-4 sm:pt-1 sm:pb-3">
            <SignUpForm />
          </CardContent>
        </div>
      </Card>
    </div>
  );
};

export default SignUp;
