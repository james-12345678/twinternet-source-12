import { Cpu, Target } from "lucide-react";

const AdultTwinHowItWorks = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue to-cyber-blue text-white mb-8">
              <Cpu className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">
              1. Montage Learning Program
            </h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Adults skip years of school-level training through an intensive,
              tailored curriculum focusing on communication, decision-making,
              and task handling.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue to-ai-accent text-white mb-8">
              <Cpu className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">2. Your Work Feeds It</h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Emails, reports, chats, voice notes. The Twin trains on the real
              tasks you do daily.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-ai-accent to-logo-teal text-white mb-8">
              <Target className="h-10 w-10" />
            </div>
            <h3 className="text-base font-bold mb-2">
              3. Human-Guided Finishing Touch
            </h3>
            <p className="text-muted-foreground text-xs leading-tight">
              Pro plans include expert data labeling for extra accuracy so
              your Twin reflects your tone, personality, and approach.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinHowItWorks;
