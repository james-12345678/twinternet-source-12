import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight } from "lucide-react";

interface StudentTwinHeroProps {
  onEnrollClick: () => void;
}

const StudentTwinHero = ({ onEnrollClick }: StudentTwinHeroProps) => {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="absolute inset-0 bg-gradient-to-br from-logo-teal/8 via-logo-blue/5 to-cyber-blue/6" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-20" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-xs sm:text-sm font-medium text-foreground backdrop-blur-sm mb-8">
            <GraduationCap className="mr-2 h-5 w-5 text-logo-teal" />
            Student Twin
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight mb-8">
            <span className="bg-gradient-to-br from-logo-teal to-logo-blue bg-clip-text text-transparent">
              Learn humanly.
            </span>
            <br />
            <span className="text-foreground">Deliver super humanly.</span>
          </h1>

          <p className="mx-auto max-w-3xl text-sm sm:text-base text-foreground/90 mb-8">
            The Student Twin is your personal AI that grows with you, trained
            from your own lessons, reflections, and assignments in school.
            Unlike generic AI tools, your Twin understands your unique
            learning style, strengths, and personality.
          </p>

          <Button
            onClick={onEnrollClick}
            size="lg"
            className="bg-gradient-to-r from-ai-accent to-cyber-blue hover:from-ai-accent/90 hover:to-cyber-blue/90 text-white border-none px-10 py-7 text-sm sm:text-base font-bold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
          >
            Enroll Student
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinHero;
