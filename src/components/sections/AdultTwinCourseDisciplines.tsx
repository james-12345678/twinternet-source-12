import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Cpu, Zap } from "lucide-react";

const AdultTwinCourseDisciplines = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
            Course Disciplines Available
          </h2>
          <p className="text-xs text-muted-foreground">
            Access specialized training modules once logged in to your Twin dashboard.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-8 max-w-6xl mx-auto">
          {/* Programming & Development */}
          <Card className="border-2 border-logo-blue/20 shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-8">
                <Cpu className="h-10 w-10 text-logo-blue" />
              </div>
              <h3 className="text-sm font-bold mb-4">Programming & Development</h3>
              <div className="flex flex-col items-center">
                <div className="space-y-3 mb-8">
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-logo-blue mr-2" />
                    <span className="text-xs">Programming Logic</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-logo-blue mr-2" />
                    <span className="text-xs">Data Structures & Algorithms</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-logo-blue mr-2" />
                    <span className="text-xs">Web Development</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI & Machine Learning */}
          <Card className="border-2 border-cyber-blue shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-8">
                <Zap className="h-10 w-10 text-cyber-blue" />
              </div>
              <h3 className="text-sm font-bold mb-4">AI & Machine Learning</h3>
              <div className="flex flex-col items-center">
                <div className="space-y-3 mb-8">
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-cyber-blue mr-2" />
                    <span className="text-xs">Machine Learning Fundamentals</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-cyber-blue mr-2" />
                    <span className="text-xs">Deep Learning & Neural Networks</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-cyber-blue mr-2" />
                    <span className="text-xs">Computer Vision & NLP</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security & Cloud */}
          <Card className="border-2 border-ai-accent/20 shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-ai-accent/20 to-ai-accent/40 mb-8">
                <Zap className="h-10 w-10 text-ai-accent" />
              </div>
              <h3 className="text-sm font-bold mb-4">Security & Cloud</h3>
              <div className="flex flex-col items-center">
                <div className="space-y-3 mb-8">
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-ai-accent mr-2" />
                    <span className="text-xs">Cybersecurity Essentials</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-ai-accent mr-2" />
                    <span className="text-xs">Cloud Infrastructure</span>
                  </div>
                  <div className="flex items-center justify-start">
                    <CheckCircle className="h-5 w-5 text-ai-accent mr-2" />
                    <span className="text-xs">IoT & Edge Computing</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinCourseDisciplines;
