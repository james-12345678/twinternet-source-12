import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";

const AdultTwinWhyDifferent = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-8">
            Why It's Different
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-6 rounded-lg bg-background border">
              <CheckCircle className="h-8 w-8 text-logo-blue mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-xs">You own the AI</h3>
              <p className="text-xs text-muted-foreground">
                Not us, not the cloud provider.
              </p>
            </div>
            <div className="p-6 rounded-lg bg-background border">
              <CheckCircle className="h-8 w-8 text-cyber-blue mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-xs">Human-trained</h3>
              <p className="text-xs text-muted-foreground">Not AI-trained.</p>
            </div>
            <div className="p-6 rounded-lg bg-background border">
              <CheckCircle className="h-8 w-8 text-ai-accent mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-xs">Built for your tasks</h3>
              <p className="text-xs text-muted-foreground">Your way.</p>
            </div>
          </div>

          <div id="signup" className="mt-8">
            <div className="bg-gradient-to-r from-logo-teal/10 to-logo-blue/10 border border-logo-teal/20 rounded-lg p-6 mb-6">
              <h3 className="text-sm font-semibold text-center mb-2">Your twin, your future</h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Start your AI Twin training journey today
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="w-full bg-gradient-to-r from-logo-teal to-logo-blue text-white px-10 py-7 text-sm sm:text-base lg:text-lg font-bold hover:scale-105 transition-all duration-300"
            >
              <Link to="/signin">
                Sign In
                <ArrowRight className="ml-3 h-6 w-6" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdultTwinWhyDifferent;
