import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle, ArrowLeft, Home, FileText } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { apiFetch } from "@/lib/api";

const EnterpriseWaitingList = () => {
  const params = new URLSearchParams(window.location.search);
  const product = params.get("product");
  const isAnansi = product === "anansi";

  const [formData, setFormData] = useState(() =>
    isAnansi
      ? {
          parentEmail: "",
          phone: "",
          studentName: "",
          institution: "",
          agreeToUpdates: false,
        }
      : {
          email: "",
          company: "",
          agreeToUpdates: false,
        }
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let waitingListData: any;

      if (isAnansi) {
        waitingListData = {
          parentEmail: formData.parentEmail,
          phone: formData.phone,
          studentName: formData.studentName,
          institution: formData.institution,
          type: "anansi",
          submittedAt: new Date().toISOString(),
        };
      } else {
        waitingListData = {
          email: formData.email,
          company: formData.company,
          type: "enterprise",
          submittedAt: new Date().toISOString(),
        };
      }

      const response = await apiFetch("WaitingList/add-to-waiting-list", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(waitingListData),
      });

      // Read the response body once
      let responseData = null;
      try {
        responseData = await response.json();
      } catch (jsonError) {
        // Handle non-JSON responses
        responseData = { message: 'Server error' };
      }

      if (response.ok) {
        setIsSubmitted(true);
      } else {
        alert(responseData.message || 'Failed to join waiting list. Please try again.');
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-lg mx-auto">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-electric-teal to-neural-blue rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-4">You're on the List!</h3>
              <p className="text-muted-foreground mb-6">
                {isAnansi ? 'Thank you for joining the Anansi Academy waitlist. We will contact you with updates.' : "Thank you for your interest in AnansiAI Enterprise. We'll notify you as soon as it becomes available."}
              </p>
              <div className="flex justify-center">
                <Button asChild variant="outline">
                  <Link to="/" className="flex items-center justify-center">
                    <Home className="h-4 w-4 mr-2" />
                    Home
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-16">
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm">
            <Link to={isAnansi ? "/products/anansi-academy" : "/products/enterprise-twin"} className="flex items-center">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
        </div>

        {/* Updated design to match the image (compact) */}
        <Card className="max-w-md mx-auto bg-gradient-to-br from-cyan-50/50 to-blue-50/50 border-0 shadow-lg">
          <CardContent className="p-6">
            {/* Icon and Header (compact) */}
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-gradient-to-r from-logo-teal to-logo-blue rounded-full flex items-center justify-center mx-auto mb-3">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-1">
                {isAnansi ? 'Join Anansi Academy Waitlist' : 'Join Enterprise Waiting List'}
              </h2>
              <p className="text-xs text-gray-600">
                {isAnansi ? 'Be first to access Anansi Academy — personalized textbooks and AI literacy for learners.' : 'Be first to experience Enterprise Twin'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isAnansi ? (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="parentEmail" className="text-xs font-medium text-logo-teal">Parent's Email *</Label>
                    <Input
                      id="parentEmail"
                      type="email"
                      value={formData.parentEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, parentEmail: e.target.value }))}
                      placeholder="parent@example.com"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-logo-teal focus:ring-logo-teal/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-xs font-medium text-logo-teal">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+254 7xx xxx xxx"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-logo-teal focus:ring-logo-teal/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="studentName" className="text-xs font-medium text-logo-teal">Student Name *</Label>
                    <Input
                      id="studentName"
                      value={formData.studentName}
                      onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                      placeholder="Jane Doe"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-logo-teal focus:ring-logo-teal/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="institution" className="text-xs font-medium text-logo-teal">Institution *</Label>
                    <Input
                      id="institution"
                      value={formData.institution}
                      onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
                      placeholder="Your School or University"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-logo-teal focus:ring-logo-teal/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="flex items-start space-x-2 p-2 bg-gradient-to-r from-logo-teal/30 to-logo-blue/30 rounded-md border border-logo-teal/10">
                    <Checkbox
                      id="agreeToUpdates"
                      checked={formData.agreeToUpdates}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToUpdates: checked as boolean }))}
                      className="mt-1 data-[state=checked]:bg-logo-teal data-[state=checked]:border-logo-teal"
                    />
                    <Label htmlFor="agreeToUpdates" className="text-xs text-gray-700 leading-relaxed cursor-pointer">I agree to receive updates about Anansi Academy development *</Label>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting || !formData.agreeToUpdates}
                    className="w-full h-10 bg-gradient-to-r from-logo-teal to-logo-blue text-white font-semibold text-sm rounded-md shadow transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Joining..." : "Join Waitlist"}
                  </Button>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <Label htmlFor="email" className="text-xs font-medium text-cyan-600">Business Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="john@company.com"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-cyan-400 focus:ring-cyan-400/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="company" className="text-xs font-medium text-blue-600">Company *</Label>
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                      placeholder="Acme Corp"
                      className="h-10 text-sm bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400/20 rounded-md"
                      required
                    />
                  </div>

                  <div className="flex items-start space-x-2 p-2 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-md border border-cyan-100">
                    <Checkbox
                      id="agreeToUpdates"
                      checked={formData.agreeToUpdates}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToUpdates: checked as boolean }))}
                      className="mt-1 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                    />
                    <Label htmlFor="agreeToUpdates" className="text-xs text-gray-700 leading-relaxed cursor-pointer">I agree to receive updates about Enterprise Twin development *</Label>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting || !formData.agreeToUpdates}
                    className="w-full h-10 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold text-sm rounded-md shadow transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Joining..." : "Join Waiting List"}
                  </Button>
                </>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default EnterpriseWaitingList;
