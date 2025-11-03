import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageNavigation from "@/components/PageNavigation";
import StudentEnrollmentForm from "@/components/StudentEnrollmentForm";
import StudentTwinHero from "@/components/sections/StudentTwinHero";
import StudentTwinWhatMakesSpecial from "@/components/sections/StudentTwinWhatMakesSpecial";
import StudentTwinHowItWorks from "@/components/sections/StudentTwinHowItWorks";
import StudentTwinTargetSchools from "@/components/sections/StudentTwinTargetSchools";
import StudentTwinWhyStartEarly from "@/components/sections/StudentTwinWhyStartEarly";
import StudentTwinFinalCTA from "@/components/sections/StudentTwinFinalCTA";

const StudentTwin = () => {
  const [showEnrollmentForm, setShowEnrollmentForm] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Page Navigation */}
      <div className="container mx-auto px-4 pt-6">
        <PageNavigation
          fallbackPath="/"
          showNext={true}
          nextPath="/products/adult-twin"
          nextLabel="Adult Twin"
        />
      </div>

      <StudentTwinHero onEnrollClick={() => setShowEnrollmentForm(true)} />

      <StudentTwinWhatMakesSpecial />

      <StudentTwinHowItWorks />

      <StudentTwinTargetSchools />

      <StudentTwinWhyStartEarly />

      <StudentTwinFinalCTA onEnrollClick={() => setShowEnrollmentForm(true)} />

      <Footer />

      {/* Student Enrollment Form Dialog */}
      <Dialog open={showEnrollmentForm} onOpenChange={setShowEnrollmentForm}>
        <DialogContent className="sm:max-w-6xl max-h-[95vh] overflow-y-auto p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Student Twin Enrollment</DialogTitle>
            <DialogDescription>
              Start your AI Twin training journey today
            </DialogDescription>
          </DialogHeader>
          <div className="p-6">
            <StudentEnrollmentForm />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentTwin;
