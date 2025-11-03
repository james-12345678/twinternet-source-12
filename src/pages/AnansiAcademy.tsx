import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { BookOpen, Shield, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const AnansiAcademy: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-logo-teal/8 via-logo-blue/5 to-logo-teal/6" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-10" />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center rounded-full border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm mb-6">
              <BookOpen className="mr-2 h-5 w-5 text-logo-teal" />
              Anansi Academy
            </div>

            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight mb-6">
              <span className="bg-gradient-to-br from-logo-teal to-logo-blue bg-clip-text text-transparent">Anansi AI.</span>
              <br />
              <span className="text-foreground">Learning That Captures More Than Just Grades</span>
            </h1>

            <p className="mx-auto max-w-3xl text-xs sm:text-sm text-muted-foreground mb-8 leading-relaxed">
              Personalized textbooks, safe online learning, and a Living CV (your child’s AI Literacy Certificate for the future).
            </p>

            <div className="flex flex-col items-center gap-4">
              <Button asChild size="lg" className="bg-gradient-to-r from-logo-teal to-logo-blue text-white border-none px-8 py-4 text-sm font-bold shadow-lg hover:scale-[1.02] transition">
                <Link to="/enterprise-waiting-list?product=anansi">Join Waitlist</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer - Cards like EnterpriseTwin */}
      <section className="py-16 bg-muted/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">What We Offer</h2>
            <p className="text-sm text-muted-foreground max-w-3xl mx-auto">Personalized Lessons in Textbook Form — Every child receives a unique textbook, tailored to their pace and level. No expensive tablets needed; our books are printable and simple to use. Learning adapts and grows with your child.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-blue/40 mb-6">
                  <Shield className="h-10 w-10 text-logo-teal" />
                </div>
                <h3 className="text-sm font-bold mb-4">🛡️ Online Guardrails</h3>
                <p className="text-muted-foreground text-xs">Protects children from harmful sites (18+, gambling, toxic media). Filters out distractions and cyberbullying. Encourages safe, healthy digital habits from an early age.</p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-6">
                  <BookOpen className="h-10 w-10 text-logo-blue" />
                </div>
                <h3 className="text-sm font-bold mb-4">The Living CV</h3>
                <p className="text-muted-foreground text-xs">The Living CV goes beyond grades to capture creativity, problem-solving, and leadership. It builds a unique AI tool trained only on your child’s skills and growth — not a generic model.</p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <CardContent className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-6">
                  <Users className="h-10 w-10 text-logo-teal" />
                </div>
                <h3 className="text-sm font-bold mb-4">👩‍🏫 Guided by Teachers</h3>
                <p className="text-muted-foreground text-xs">Qualified teachers lead the learning and are equipped with tools to manage personalized lessons and give clear feedback.</p>
              </CardContent>
            </Card>
          </div>

          <div className="max-w-3xl mx-auto mt-8 text-center text-muted-foreground">
            <p className="mb-4 text-[11px]">Enroll Options: Through your school or direct with Anansi. Either way, your child receives personalized textbooks, a Living CV, and safe online learning.</p>
            <p className="mb-6 text-[11px]">We partner with schools and universities to bring Anansi Academy into classrooms. If your school hasn’t joined yet: your school can be the first to partner with Anansi Academy. Talk to us to get started.</p>
            <div className="inline-flex items-center gap-4">
              <a className="text-xs font-medium text-logo-teal hover:underline">Partner With Us</a>
              <span className="inline-block px-3 py-1 rounded-md bg-muted text-xs font-medium">Personalized textbooks — coming soon</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AnansiAcademy;
