import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, User, School, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";

const StudentEnrollmentForm = () => {
  const [formData, setFormData] = useState({
    studentName: "",
    guardianEmail: "",
    gradeLevel: "",
    subjectArea: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const subjectOptions = [
    "STEM",
    "Languages",
    "Arts & Sports",
    "Social Sciences",
    "General Studies"
  ];

  const gradeOptions = [
    "Primary School (K-5)",
    "Middle School (6-8)",
    "High School (9-12)"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const waitingListData = {
        email: formData.guardianEmail,
        studentName: formData.studentName,
        gradeLevel: formData.gradeLevel,
        subjectArea: formData.subjectArea,
        type: 'student', // Specify this is for student twin
        submittedAt: new Date().toISOString(),
      };

      const response = await apiFetch('WaitingList/add-to-waiting-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
        alert("Successfully added to Student Twin waiting list! We'll contact you when it becomes available.");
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

  return (
    <div className="max-w-sm mx-auto p-3 space-y-3">
      <div className="text-center mb-3">
        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue text-white mb-2">
          <GraduationCap className="h-4 w-4" />
        </div>
        <h1 className="text-sm font-bold mb-1">Student Twin Waiting List</h1>
        <p className="text-muted-foreground text-xs">Join the waitlist for early access</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Card className="border-electric-teal/30 hover:border-electric-teal/60 transition-colors duration-300 bg-gradient-to-br from-electric-teal/5 to-neural-blue/5">
          <CardContent className="p-4 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="studentName" className="text-xs text-electric-teal font-medium">Student Name *</Label>
              <Input
                id="studentName"
                placeholder="Full name"
                value={formData.studentName}
                onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                className="h-7 text-xs border-electric-teal/40 focus:border-electric-teal focus:ring-electric-teal/20"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="guardianEmail" className="text-xs text-neural-blue font-medium">Contact Email *</Label>
              <Input
                id="guardianEmail"
                type="email"
                placeholder="email@example.com"
                value={formData.guardianEmail}
                onChange={(e) => setFormData(prev => ({ ...prev, guardianEmail: e.target.value }))}
                className="h-7 text-xs border-neural-blue/40 focus:border-neural-blue focus:ring-neural-blue/20"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="gradeLevel" className="text-xs text-cyber-blue font-medium">Grade Level *</Label>
              <Select
                value={formData.gradeLevel}
                onValueChange={(value) => setFormData(prev => ({ ...prev, gradeLevel: value }))}
                required
              >
                <SelectTrigger className="h-7 text-xs border-cyber-blue/40 focus:border-cyber-blue focus:ring-cyber-blue/20">
                  <SelectValue placeholder="Select grade level" />
                </SelectTrigger>
                <SelectContent>
                  {gradeOptions.map((grade) => (
                    <SelectItem key={grade} value={grade} className="text-xs">
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="subjectArea" className="text-xs text-ai-accent font-medium">Primary Subject Interest *</Label>
              <Select
                value={formData.subjectArea}
                onValueChange={(value) => setFormData(prev => ({ ...prev, subjectArea: value }))}
                required
              >
                <SelectTrigger className="h-7 text-xs border-ai-accent/40 focus:border-ai-accent focus:ring-ai-accent/20">
                  <SelectValue placeholder="Select subject area" />
                </SelectTrigger>
                <SelectContent>
                  {subjectOptions.map((subject) => (
                    <SelectItem key={subject} value={subject} className="text-xs">
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-center pt-1">
          <Button
            type="submit"
            disabled={isSubmitting}
            size="sm"
            className="bg-gradient-to-r from-electric-teal via-neural-blue to-cyber-blue text-white px-5 py-1.5 text-xs font-bold hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {isSubmitting ? (
              <>
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="mr-2 h-3 w-3" />
                Join Waiting List
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default StudentEnrollmentForm;
