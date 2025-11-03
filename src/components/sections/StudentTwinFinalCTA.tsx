import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, CheckCircle } from "lucide-react";

interface StudentTwinFinalCTAProps {
  onEnrollClick: () => void;
}

const StudentTwinFinalCTA = ({ onEnrollClick }: StudentTwinFinalCTAProps) => {
  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-gradient-to-br from-logo-teal/10 via-logo-blue/5 to-cyber-blue/10">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-xs sm:text-sm font-medium text-foreground backdrop-blur-sm mb-8">
            <GraduationCap className="mr-2 h-5 w-5 text-logo-teal" />
            Start Your Journey Today
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6">
            <span className="bg-gradient-to-br from-logo-teal to-logo-blue bg-clip-text text-transparent">
              Ready to Train Your Twin?
            </span>
          </h2>

          <p className="text-sm sm:text-base text-foreground/75 mb-8 max-w-2xl mx-auto leading-relaxed">
            Don't wait! Start building your personal AI Twin today and give
            yourself the competitive advantage for tomorrow's world.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <Button
              onClick={onEnrollClick}
              size="lg"
              className="bg-gradient-to-r from-logo-teal to-logo-blue hover:from-logo-teal/90 hover:to-logo-blue/90 text-white border-none px-8 py-4 text-sm sm:text-base font-bold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
            >
              Enroll Student
              <ArrowRight className="ml-4 h-7 w-7" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 rounded-full flex items-center justify-center mb-3">
                <CheckCircle className="h-6 w-6 text-logo-teal" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-foreground/75">
                Lifetime Training
              </span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 rounded-full flex items-center justify-center mb-3">
                <CheckCircle className="h-6 w-6 text-logo-blue" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-foreground/75">
                Human-Supervised Learning
              </span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 rounded-full flex items-center justify-center mb-3">
                <CheckCircle className="h-6 w-6 text-cyber-blue" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-foreground/75">
                Your Personal AI Forever
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinFinalCTA;
