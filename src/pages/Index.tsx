import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import TrainingDemo from "@/components/TrainingDemo";
import TrainingProgressReport from "@/components/TrainingProgressReport";
import {
  GraduationCap,
  Briefcase,
  Building2,
  ArrowRight,
  BookOpen,
  Users,
  Lightbulb,
  X,
  Mail,
  MessageCircle,
  Share2,
} from "lucide-react";

const Index = () => {
  const [showProgressReport, setShowProgressReport] = useState(false);
  const [currentPopup, setCurrentPopup] = useState<number | null>(null);
  const [popupSequence, setPopupSequence] = useState(0);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [expandedBlog, setExpandedBlog] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-logo-teal/8 via-logo-blue/5 to-cyber-blue/6" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-20" />

        <div className="container relative mx-auto px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 sm:mb-6">
              Learn Humanly.{" "}
              <span className="bg-gradient-to-br from-logo-teal to-logo-blue bg-clip-text text-transparent">
                Deliver Superhumanly.
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 leading-relaxed px-4 sm:px-0">
              Train your personal AI Twin designed to match your personality,
              skills, and style.
            </p>
          </div>
        </div>
      </section>


      {/* Twin Growth Flow */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-foreground mb-12 sm:mb-16">
              How Your Twin Grows With You
            </h2>

            {/* Triangular layout with circular flow */}
            {/* Unified responsive 3-step process */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {/* Step 1: You Share */}
              <div className="text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 relative">
                  <div className="w-full h-full bg-gradient-to-br from-logo-teal to-logo-blue rounded-full flex items-center justify-center shadow-lg">
                    <Users className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-logo-teal text-white text-sm font-bold">
                    1
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground">
                    You Share
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Tell your story through daily tasks
                </p>
              </div>

              {/* Step 2: Twin Learns */}
              <div className="text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-gradient-to-br from-slate-800 to-slate-700 rounded-lg shadow-lg flex items-center justify-center">
                  <img
                    src="https://cdn.builder.io/api/v1/image/assets%2Fec8aaf6f713d4001ba68182e7cd7ce77%2Fe4efd42219fb4deabaee31adbd5f6fe2?format=webp&width=800"
                    alt="Twin synchronization"
                    className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
                  />
                </div>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-logo-blue text-white text-sm font-bold">
                    2
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground">
                    Twin Learns
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground">
                  AI captures your style
                </p>
              </div>

              {/* Step 3: You Deliver */}
              <div className="text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 relative">
                  <div className="w-full h-full bg-gradient-to-br from-logo-teal to-cyber-blue rounded-lg shadow-lg flex items-center justify-center">
                    <img
                      src="https://cdn.builder.io/api/v1/image/assets%2Fec8aaf6f713d4001ba68182e7cd7ce77%2F0b8dcc308c0849bfb5cec098500ba084?format=webp&width=800"
                      alt="Your twin delivers output"
                      className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
                    />
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-logo-teal text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      your twin
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-cyber-blue text-white text-sm font-bold">
                    3
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground">
                    You Deliver
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground">
                  1,000,000x faster, in your voice
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple CTA - Moved after twin growth */}
      <section className="py-8 sm:py-12 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-base sm:text-lg lg:text-xl font-extrabold text-foreground mb-4 sm:mb-6">
              Own Your AI. Stay Competitive.
            </h3>

            <div className="flex flex-col items-center gap-4 sm:gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <h3 className="text-sm sm:text-base lg:text-sm font-bold text-foreground text-center">
                  Your twin, your future
                </h3>
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-logo-teal to-logo-blue hover:from-logo-teal/90 hover:to-logo-blue/90 text-white px-6 sm:px-8 py-3 text-sm sm:text-sm font-bold shadow-2xl transition-colors duration-75 w-full sm:w-auto"
                >
                  <Link
                    to="/signin"
                    className="flex items-center justify-center"
                  >
                    Sign Up / Sign In
                    <ArrowRight className="ml-2 sm:ml-3 h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                </Button>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground text-center max-w-md px-4 sm:px-0 mx-auto">
                  Join thousands who've already secured their competitive edge with personalized AI
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* AI Twin Capabilities Showcase */}
      <section className="py-20 sm:py-24 bg-gradient-to-br from-logo-teal/10 via-logo-blue/8 to-cyber-blue/12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern"></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 sm:mb-20">
              <div className="inline-block px-6 py-3 bg-gradient-to-r from-electric-teal to-cyber-blue rounded-full border border-white/20 mb-8 shadow-xl">
                <span className="text-sm font-bold text-white uppercase tracking-wider">
                  AI Twin Capabilities
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold mb-8">
                <span className="bg-gradient-to-r from-electric-teal via-neural-blue to-cyber-blue bg-clip-text text-transparent">
                  Automate, Scale, Grow
                </span>
              </h2>
              <p className="text-sm text-foreground/90 max-w-4xl mx-auto mb-6 leading-relaxed">
                Save time with smart automation that works like you do. Your AI
                Twin handles conversations while you focus on what matters most.
                Turn your expertise into income while your Twin engages clients
                and creates content that's uniquely yours.
              </p>
            </div>

            {/* Clean Grid Layout - No Repetition */}
            <div className="relative overflow-hidden py-8 sm:py-12 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-r from-electric-teal/5 via-transparent to-cyber-blue/5"></div>

              <div className="relative z-10 px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
                  {/* Card 1: AI Phone Assistant */}
                  <div className="relative bg-gradient-to-br from-white via-white/98 to-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-electric-teal/20 p-4 h-40">
                    <div className="absolute top-2 left-2 w-5 h-5 bg-gradient-to-br from-electric-teal via-neural-blue to-cyber-blue rounded-full text-white font-bold text-sm flex items-center justify-center shadow-md">
                      1
                    </div>
                    <div className="text-center flex flex-col h-full justify-center items-center pt-2">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-electric-teal to-neural-blue rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="px-1">
                        <h3 className="text-sm text-black mb-1 font-['Inter'] font-bold leading-tight">
                          AI Phone Assistant
                        </h3>
                        <p className="text-xs text-black/80 font-['Inter'] font-medium leading-tight">
                          Digital extension for texts & emails
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Blockchain Token */}
                  <div className="relative bg-gradient-to-br from-white via-white/98 to-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-neural-blue/20 p-4 h-40">
                    <div className="absolute top-2 left-2 w-5 h-5 bg-gradient-to-br from-neural-blue via-cyber-blue to-electric-teal rounded-full text-white font-bold text-sm flex items-center justify-center shadow-md">
                      2
                    </div>
                    <div className="text-center flex flex-col h-full justify-center items-center pt-2">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-neural-blue via-cyber-blue to-electric-teal rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="px-1">
                        <h3 className="text-sm text-black mb-1 font-['Inter'] font-bold leading-tight">
                          Twin Token
                        </h3>
                        <p className="text-xs text-black/80 font-['Inter'] font-medium leading-tight">
                          Blockchain verified unique twin
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Global Languages */}
                  <div className="relative bg-gradient-to-br from-white via-white/98 to-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-ai-accent/20 p-4 h-40">
                    <div className="absolute top-2 left-2 w-5 h-5 bg-gradient-to-br from-ai-accent via-logo-blue to-neural-blue rounded-full text-white font-bold text-sm flex items-center justify-center shadow-md">
                      3
                    </div>
                    <div className="text-center flex flex-col h-full justify-center items-center pt-2">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-ai-accent via-logo-blue to-neural-blue rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
                        </svg>
                      </div>
                      <div className="px-1">
                        <h3 className="text-sm text-black mb-1 font-['Inter'] font-bold leading-tight">
                          Multi Languages
                        </h3>
                        <p className="text-xs text-black/80 font-['Inter'] font-medium leading-tight">
                          International & local support
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Live Internet */}
                  <div className="relative bg-gradient-to-br from-white via-white/98 to-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-logo-teal/20 p-4 h-40">
                    <div className="absolute top-2 left-2 w-5 h-5 bg-gradient-to-br from-logo-teal via-electric-teal to-ai-accent rounded-full text-white font-bold text-sm flex items-center justify-center shadow-md">
                      4
                    </div>
                    <div className="text-center flex flex-col h-full justify-center items-center pt-2">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-logo-teal via-electric-teal to-ai-accent rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div className="px-1">
                        <h3 className="text-sm text-black mb-1 font-['Inter'] font-bold leading-tight">
                          Live Internet
                        </h3>
                        <p className="text-xs text-black/80 font-['Inter'] font-medium leading-tight">
                          Turn chats into monetizable blogs
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Competitive Advantage Proof */}
      <section className="py-8 sm:py-12 bg-gradient-to-br from-logo-teal/5 to-logo-blue/5">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center">
              {/* Video Space */}
              <div className="bg-muted rounded-2xl aspect-video flex items-center justify-center order-2 lg:order-1">
                <div className="text-center">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-logo-teal to-logo-blue flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-5 h-5 sm:w-6 sm:h-6 text-white ml-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M6.3 2.84A1 1 0 004 3.52v12.96a1 1 0 001.6.8L14.8 11.6a1 1 0 000-1.6L5.6 3.64a1 1 0 00-.7-.16.97.97 0 00-.6.16z" />
                    </svg>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    testimonial
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Product Snapshot */}
      <section id="products" className="py-12 sm:py-16 lg:py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
              <Link
                to="/products/student-twin"
                className="group block p-6 sm:p-8 rounded-2xl bg-background shadow-lg hover:shadow-2xl transition-shadow duration-150"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-4 sm:mb-6">
                  <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                  Student Twin
                </h3>
                <p className="text-sm text-muted-foreground">
                  For learners of all ages.
                </p>
              </Link>

              <Link
                to="/products/adult-twin"
                className="group block p-6 sm:p-8 rounded-2xl bg-background shadow-lg hover:shadow-2xl transition-shadow duration-150"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-4 sm:mb-6">
                  <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-logo-blue" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                  Adult Twin
                </h3>
                <p className="text-sm text-muted-foreground">
                  Fast-track training for professionals.
                </p>
              </Link>

              <Link
                to="/products/enterprise-twin"
                className="group block p-6 sm:p-8 rounded-2xl bg-background shadow-lg hover:shadow-2xl transition-shadow duration-150 sm:col-span-2 lg:col-span-1"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-4 sm:mb-6">
                  <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-cyber-blue" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                  Enterprise Twin
                </h3>
                <p className="text-sm text-muted-foreground">
                  Scalable AI solutions for teams.
                </p>
              </Link>
            </div>

            <div className="mt-8 sm:mt-12 text-center">
              <p className="text-xs sm:text-sm lg:text-sm text-foreground/80 max-w-2xl mx-auto px-4 sm:px-0 mb-6">
                Ready to Train Your Twin at early age? Start building a personal
                AI that truly understands you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Insights & Updates */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <h2 className="text-base sm:text-lg lg:text-xl font-bold mb-4">
              Insights & Updates
            </h2>
            <p className="text-xs sm:text-sm lg:text-base text-muted-foreground max-w-3xl mx-auto px-4 sm:px-0">
              Latest thoughts on AI, education, and the future of personalized
              technology.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            <Card className="border-0 bg-background shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4 sm:p-6">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-4">
                  <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <h3 className="text-sm font-bold mb-3">
                  The Future of Personal AI
                </h3>
                <p className="text-muted-foreground text-xs mb-4">
                  Why owning your AI Twin matters more than renting AI tools
                  from big tech companies.
                  {expandedBlog === 'future' && (
                    <span className="block mt-2">
                      Your AI Twin grows with you, learns your unique style, and becomes more valuable over time. Unlike subscription services, you own your data and never lose access to your personalized AI companion.
                    </span>
                  )}
                </p>
                <button
                  onClick={() => setExpandedBlog(expandedBlog === 'future' ? null : 'future')}
                  className="text-logo-teal hover:underline text-xs font-medium"
                >
                  {expandedBlog === 'future' ? 'Show less ←' : 'Read more →'}
                </button>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-4 sm:p-6">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-4">
                  <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-logo-blue" />
                </div>
                <h3 className="text-sm font-bold mb-3">Education Revolution</h3>
                <p className="text-muted-foreground text-xs mb-4">
                  How AI Twins are transforming classrooms and making learning
                  truly personalized.
                  {expandedBlog === 'education' && (
                    <span className="block mt-2">
                      Students show 300% better engagement when learning with AI Twins that adapt to their pace and learning style. Teachers report dramatic improvements in knowledge retention and student confidence.
                    </span>
                  )}
                </p>
                <button
                  onClick={() => setExpandedBlog(expandedBlog === 'education' ? null : 'education')}
                  className="text-logo-blue hover:underline text-xs font-medium"
                >
                  {expandedBlog === 'education' ? 'Show less ←' : 'Read more →'}
                </button>
              </CardContent>
            </Card>

            <Card className="border-0 bg-background shadow-lg hover:shadow-xl transition-shadow sm:col-span-2 lg:col-span-1">
              <CardContent className="p-4 sm:p-6">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-4">
                  <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 text-cyber-blue" />
                </div>
                <h3 className="text-sm font-bold mb-3">
                  Enterprise Intelligence
                </h3>
                <p className="text-muted-foreground text-xs mb-4">
                  How organizations can embody their vision and culture through
                  AI Twins.
                  {expandedBlog === 'enterprise' && (
                    <span className="block mt-2">
                      Fortune 500 companies achieve 400% productivity gains while maintaining consistent brand voice across all communications. Enterprise AI Twins scale expertise and preserve company culture at any size.
                    </span>
                  )}
                </p>
                <button
                  onClick={() => setExpandedBlog(expandedBlog === 'enterprise' ? null : 'enterprise')}
                  className="text-cyber-blue hover:underline text-xs font-medium"
                >
                  {expandedBlog === 'enterprise' ? 'Show less ←' : 'Read more →'}
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>


      <Footer />

      {/* Device Capabilities Popups */}
      {currentPopup === 1 && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl p-8 max-w-md w-full shadow-2xl border-2 border-logo-teal/30 animate-in fade-in-0 zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-2">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPopup(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">
              Email Assistant
            </h3>
            <p className="text-muted-foreground mb-6">
              Your Twin reads, prioritizes, and responds to emails using your
              writing style and communication preferences. It learns from your
              past interactions to maintain your professional tone.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentPopup(2)}
                className="flex-1 bg-logo-teal hover:bg-logo-teal/90 text-white"
              >
                Next: Messaging
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPopup(null)}
                className="flex-1"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {currentPopup === 2 && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl p-8 max-w-md w-full shadow-2xl border-2 border-logo-blue/30 animate-in fade-in-0 zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-2">
                <MessageCircle className="w-6 h-6 text-logo-blue" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPopup(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">
              Smart Messaging
            </h3>
            <p className="text-muted-foreground mb-6">
              Handle WhatsApp, Telegram, and other messaging platforms with
              intelligent responses that sound like you. Your Twin understands
              context and responds appropriately to different conversation
              types.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentPopup(3)}
                className="flex-1 bg-logo-blue hover:bg-logo-blue/90 text-white"
              >
                Next: Social Media
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPopup(1)}
                className="flex-1"
              >
                Back
              </Button>
            </div>
          </div>
        </div>
      )}

      {currentPopup === 3 && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl p-8 max-w-md w-full shadow-2xl border-2 border-cyber-blue/30 animate-in fade-in-0 zoom-in-95 duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-2">
                <Share2 className="w-6 h-6 text-cyber-blue" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPopup(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <h3 className="text-xl font-bold text-foreground mb-3">
              Social Media Manager
            </h3>
            <p className="text-muted-foreground mb-6">
              Post content, engage with followers, and maintain your social
              media presence across all platforms with your unique voice.
              Available on Mobile, Desktop, Tablet, and Web Browser.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentPopup(null)}
                className="flex-1 bg-cyber-blue hover:bg-cyber-blue/90 text-white"
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPopup(2)}
                className="flex-1"
              >
                Back
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Training Progress Report Dialog */}
      <TrainingProgressReport
        isOpen={showProgressReport}
        onClose={() => setShowProgressReport(false)}
      />
    </div>
  );
};

export default Index;
