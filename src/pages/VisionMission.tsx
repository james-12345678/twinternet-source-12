import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import {
  Target,
  Eye,
  CheckCircle,
  ArrowRight,
  Users,
  Shield,
  Heart,
  Lightbulb,
  Award,
  Compass,
} from "lucide-react";

const VisionMission = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      {/* Hero Section */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm mb-6">
              <Lightbulb className="mr-2 h-4 w-4 text-logo-teal" />
              Vision & Mission
            </div>

            <h1 className="text-base sm:text-lg lg:text-xl font-bold tracking-tight mb-4">
              <span className="bg-gradient-to-br from-logo-teal to-logo-blue bg-clip-text text-transparent">
                Building the Future
              </span>
              <br />
              <span className="text-foreground">of Human-AI Partnership</span>
            </h1>

            <p className="mx-auto max-w-2xl text-[10px] sm:text-xs text-muted-foreground mb-8 leading-relaxed">
              At AnansiAI, we envision a world where AI enhances human potential rather than replacing it. Our mission is to create personal AI companions that truly understand and grow with each individual.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision Cards */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Mission */}
            <Card className="border-0 bg-background shadow-xl">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-4">
                    <Target className="h-8 w-8 text-logo-teal" />
                  </div>
                  <h2 className="text-base sm:text-lg lg:text-xl font-bold mb-4 text-logo-teal">
                    Our Mission
                  </h2>
                </div>
                
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
                    To democratize AI by making it personal, private, and accessible to every human being. We create AI Twins that learn exclusively from individual experiences, ensuring each person has a truly personalized AI companion.
                  </p>

                  <div className="space-y-3">
                    <h3 className="text-base sm:text-lg lg:text-xl font-bold mb-3">Mission Pillars</h3>
                    <div className="space-y-2 max-w-xs mx-auto">
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-teal mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Personal AI that reflects individual thinking patterns</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-teal mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Privacy-first architecture with complete user ownership</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-teal mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Education-based training through natural learning</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-teal mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Sustainable and ethical AI development practices</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vision */}
            <Card className="border-0 bg-background shadow-xl">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-4">
                    <Eye className="h-8 w-8 text-logo-blue" />
                  </div>
                  <h2 className="text-base sm:text-lg lg:text-xl font-bold mb-4 text-logo-blue">
                    Our Vision
                  </h2>
                </div>
                
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
                    A future where every person has a personal AI Twin that enhances their capabilities, preserves their unique perspective, and grows alongside them throughout their life journey.
                  </p>

                  <div className="space-y-3">
                    <h3 className="text-base sm:text-lg lg:text-xl font-bold mb-3">Vision in Action</h3>
                    <div className="space-y-2 max-w-sm mx-auto">
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-blue mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Students graduate with AI Twins trained in their learning&nbsp;style</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-blue mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Professionals amplify their expertise through AI&nbsp;partners</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-blue mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">Organizations embody their culture through institutional&nbsp;Twins</span>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-4 w-4 text-logo-blue mt-0.5 flex-shrink-0" />
                        <span className="text-[10px] text-left">AI becomes a tool for human enhancement, not&nbsp;replacement</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-lg sm:text-xl font-bold mb-4">
              What Drives Us
            </h2>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Our core values guide every decision we make in building the future of personal AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-4">
                <Heart className="h-6 w-6 text-logo-teal" />
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">Human-first AI</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Technology that adapts to humans, not the other way around.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-4">
                <Shield className="h-6 w-6 text-logo-blue" />
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">
                Privacy by design
              </h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Your data stays yours. No mining, no sharing, complete ownership.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-4">
                <Award className="h-6 w-6 text-cyber-blue" />
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">
                Excellence through education
              </h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Building AI through structured learning, not data scraping.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-ai-accent/20 to-ai-accent/40 mb-4">
                <Users className="h-6 w-6 text-ai-accent" />
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">
                Community empowerment
              </h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Democratizing AI access for individuals and communities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-base sm:text-lg font-bold mb-4">
              Our Journey Forward
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-teal to-logo-blue text-white mb-4">
                <span className="text-sm font-bold">1</span>
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">Foundation</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Launch student programs and establish core AI Twin training methodologies.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-blue to-cyber-blue text-white mb-4">
                <span className="text-sm font-bold">2</span>
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">Expansion</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Scale to universities, professionals, and organizations worldwide.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-cyber-blue to-ai-accent text-white mb-4">
                <span className="text-sm font-bold">3</span>
              </div>
              <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">Transformation</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Reshape how humanity interacts with AI through personal companionship.
              </p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Card className="max-w-2xl mx-auto border-2 border-logo-teal/20 bg-gradient-to-br from-logo-teal/5 to-logo-blue/5">
              <CardContent className="p-6">
                <h3 className="text-sm sm:text-base lg:text-lg font-bold mb-3">
                  Join Us in Shaping This Future
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Be part of the movement toward personal, private, and powerful AI that truly serves humanity.
                </p>
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-logo-teal to-logo-blue text-white px-8 py-3 text-xs font-bold hover:scale-105 transition-all duration-300"
                >
                  <Link to="/train-your-twin" className="flex items-center">
                    Start Your Journey
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default VisionMission;
