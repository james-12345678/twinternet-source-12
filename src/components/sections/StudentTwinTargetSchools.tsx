import { Card, CardContent } from "@/components/ui/card";
import { School, GraduationCap, University } from "lucide-react";

const StudentTwinTargetSchools = () => {
  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Who It's For
          </h2>
          <p className="text-sm sm:text-base text-foreground/75 max-w-2xl mx-auto">
            Each level unlocks new skills: from simple writing aids to
            personal research assistants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-8 text-center">
              <School className="h-12 w-12 text-neural-blue mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Primary School</h3>
              <p className="text-foreground/70 text-sm sm:text-base">
                Build foundational learning habits and personality traits.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-8 text-center">
              <GraduationCap className="h-12 w-12 text-electric-purple mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">High School</h3>
              <p className="text-foreground/70 text-sm sm:text-base">
                Develop advanced study techniques and subject expertise.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-8 text-center">
              <University className="h-12 w-12 text-cyber-teal mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-semibold mb-2">University</h3>
              <p className="text-foreground/70 text-sm sm:text-base">
                Master research, critical thinking, and professional skills.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinTargetSchools;
