import { Card, CardContent } from "@/components/ui/card";
import { Users, TrendingUp, Target, Cpu } from "lucide-react";

const AdultTwinTargetAudience = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4">
            Who It's For
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-6 text-center">
              <Users className="h-8 w-8 text-logo-blue mx-auto mb-3" />
              <h3 className="font-bold text-sm">Job Seekers</h3>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 text-cyber-blue mx-auto mb-3" />
              <h3 className="font-bold text-sm">Entrepreneurs</h3>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-6 text-center">
              <Target className="h-8 w-8 text-ai-accent mx-auto mb-3" />
              <h3 className="font-bold text-sm">Managers</h3>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-6 text-center">
              <Target className="h-8 w-8 text-logo-teal mx-auto mb-3" />
              <h3 className="font-bold text-sm">Creatives</h3>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-lg">
            <CardContent className="p-6 text-center">
              <Cpu className="h-8 w-8 text-logo-blue mx-auto mb-3" />
              <h3 className="font-bold text-sm">Technicians</h3>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinTargetAudience;
