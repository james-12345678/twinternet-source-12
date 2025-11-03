import { Card, CardContent } from "@/components/ui/card";
import { Award, TrendingUp, UserCheck } from "lucide-react";

const AdultTwinWhy = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-lg sm:text-xl font-bold mb-4">
            Why Adults Need Their Own Twin
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-8">
                <Award className="h-10 w-10 text-logo-blue" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-logo-teal to-logo-blue bg-clip-text text-transparent">Own Your AI Future</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                Build lasting value with AI that's truly yours. Your Twin
                preserves your voice, your thinking, and your method, creating
                a permanent asset that grows with you.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-8">
                <TrendingUp className="h-10 w-10 text-cyber-blue" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-cyber-blue to-ai-accent bg-clip-text text-transparent">Stay Competitive</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                While others use generic AI tools, your Twin learns to work
                exactly like you, giving you a unique advantage in the modern
                workplace.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-ai-accent/20 to-ai-accent/40 mb-8">
                <UserCheck className="h-10 w-10 text-ai-accent" />
              </div>
              <h3 className="text-sm sm:text-base font-black mb-4 font-sans bg-gradient-to-r from-ai-accent to-logo-teal bg-clip-text text-transparent">Your Unique Voice</h3>
              <p className="text-muted-foreground text-xs leading-tight">
                Your Twin understands your tone, reasoning, and skill set
                because it learns directly from you, not scraped data.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinWhy;
