import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Briefcase, ArrowRight } from "lucide-react";

const AdultTwinHero = () => {
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/8 via-cyber-blue/5 to-logo-teal/6" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-20" />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm mb-8">
            <Briefcase className="mr-2 h-5 w-5 text-logo-blue" />
            Adult Twin
          </div>

          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight mb-8">
            <span className="bg-gradient-to-br from-logo-blue to-cyber-blue bg-clip-text text-transparent">
              Stay relevant.
            </span>
            <br />
            <span className="text-foreground">Train your own AI.</span>
          </h1>

          <p className="mx-auto max-w-3xl text-xs sm:text-sm text-muted-foreground mb-8 leading-relaxed">
            The Adult Twin helps you compete in an AI-driven job market by
            becoming your private, personalized AI clone. It understands your
            tone, reasoning, and skill set because it learns directly from
            you, not scraped data or generic models.
          </p>

          <div className="bg-gradient-to-r from-logo-teal/10 to-logo-blue/10 border border-logo-teal/20 rounded-lg p-8 mb-8">
            <h3 className="text-sm sm:text-base font-bold text-center mb-4">Your twin, your future</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-ai-accent to-cyber-blue hover:from-ai-accent/90 hover:to-cyber-blue/90 text-white border-none px-10 py-7 text-sm sm:text-base lg:text-lg font-bold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
              >
                <Link to="/signin">
                  Sign In
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinHero;
