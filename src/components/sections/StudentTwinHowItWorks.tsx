import { UserCheck, Cpu, Zap } from "lucide-react";

const StudentTwinHowItWorks = () => {
  return (
    <section className="py-8 sm:py-12 lg:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-teal to-logo-blue text-white mb-8">
              <UserCheck className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-4">You Learn Naturally</h3>
            <p className="text-foreground/75 text-sm">
              Just attend class, do homework, reflect.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue to-cyber-blue text-white mb-8">
              <Cpu className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-4">
              Your Twin Grows Silently
            </h3>
            <p className="text-foreground/75 text-sm">
              Your assignments, quizzes, and notes feed your Twin
              automatically (through teacher uploads and system updates).
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue to-ai-accent text-white mb-8">
              <Zap className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-4">You Use It for Results</h3>
            <p className="text-foreground/75 text-sm">
              When mature, your Twin can help write reports, plan projects, or
              suggest improvements in your own style.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinHowItWorks;
