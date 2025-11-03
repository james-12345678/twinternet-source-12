import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import {
  Brain,
  Target,
  Sparkles,
  TrendingUp,
  Clock,
  Star,
  Users,
  ChevronRight,
  Zap,
  BookOpen,
  Award,
  BarChart3,
  Search,
  Filter,
  MessageCircle,
  Lightbulb,
  ChevronDown,
  Calendar,
  PlayCircle,
  CheckCircle,
  ArrowRight,
  User,
  Globe,
  Briefcase,
  Code,
  Palette,
  Calculator,
  Heart,
  Shield,
  Cpu,
  Database,
  Camera,
  Music,
  Microscope,
  Gavel,
  Leaf,
  PenTool,
  Megaphone,
  Settings,
  Eye,
  RefreshCw,
  AlertCircle,
  X,
  Plus,
  Minus,
} from "lucide-react";

interface UserProfile {
  name: string;
  level: string;
  xp: number;
  nextLevelXp: number;
  completedCourses: number;
  learningStyle: string;
  preferredTime: string;
  goals: string[];
  strengths: string[];
  weaknesses: string[];
}

interface SmartCourse {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  xpReward: number;
  aiRecommendationScore: number;
  skillsLearned: string[];
  prerequisites: string[];
  relevanceReason: string;
  icon: any;
  color: string;
  progress?: number;
  nextLesson?: string;
  estimatedCompletion?: string;
  difficulty: number;
  popularity: number;
  careerRelevance: number;
  timeToComplete: number;
  enrolledStudents: number;
  rating: number;
  isAdaptive: boolean;
  hasAiTutor: boolean;
  supportsVR: boolean;
}

interface LearningPath {
  id: string;
  name: string;
  description: string;
  courses: SmartCourse[];
  totalDuration: string;
  difficulty: string;
  careerAlignment: number;
  progress: number;
  nextMilestone: string;
  icon: any;
  color: string;
}

const SmartCourses = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("recommended");
  const [showAiAdvisor, setShowAiAdvisor] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<SmartCourse | null>(null);
  const [activeView, setActiveView] = useState<'courses' | 'paths' | 'advisor'>('courses');

  // Mock user profile data
  const userProfile: UserProfile = {
    name: user?.name || "Learner",
    level: "Advanced Beginner",
    xp: 2340,
    nextLevelXp: 3000,
    completedCourses: 7,
    learningStyle: "Visual & Hands-on",
    preferredTime: "Evenings",
    goals: ["Full-Stack Development", "AI/ML Mastery", "Career Advancement"],
    strengths: ["Problem Solving", "Quick Learning", "Attention to Detail"],
    weaknesses: ["Advanced Mathematics", "Public Speaking", "Time Management"]
  };

  // Smart course recommendations with AI scoring
  const smartCourses: SmartCourse[] = [
    {
      id: "ai-prompt-eng",
      title: "Advanced AI Prompt Engineering",
      description: "Master the art of communicating with AI systems for optimal results",
      category: "AI & Machine Learning",
      level: "Intermediate",
      duration: "4 weeks",
      xpReward: 450,
      aiRecommendationScore: 98,
      skillsLearned: ["Prompt Design", "AI Communication", "LLM Optimization"],
      prerequisites: ["Basic AI Knowledge"],
      relevanceReason: "Matches your AI/ML goals and current skill level perfectly",
      icon: Brain,
      color: "from-electric-teal to-cyber-blue",
      progress: 65,
      nextLesson: "Advanced Context Management",
      estimatedCompletion: "2 weeks",
      difficulty: 7,
      popularity: 94,
      careerRelevance: 96,
      timeToComplete: 28,
      enrolledStudents: 12847,
      rating: 4.9,
      isAdaptive: true,
      hasAiTutor: true,
      supportsVR: false
    },
    {
      id: "react-mastery",
      title: "React Ecosystem Mastery",
      description: "Deep dive into React, Next.js, and the modern frontend ecosystem",
      category: "Web Development",
      level: "Advanced",
      duration: "8 weeks",
      xpReward: 800,
      aiRecommendationScore: 94,
      skillsLearned: ["React Patterns", "Performance Optimization", "State Management"],
      prerequisites: ["JavaScript ES6+", "Basic React"],
      relevanceReason: "Essential for full-stack development career path",
      icon: Code,
      color: "from-neural-blue to-ai-accent",
      difficulty: 8,
      popularity: 89,
      careerRelevance: 93,
      timeToComplete: 56,
      enrolledStudents: 8932,
      rating: 4.8,
      isAdaptive: true,
      hasAiTutor: true,
      supportsVR: false
    },
    {
      id: "machine-learning-prod",
      title: "Production Machine Learning",
      description: "Deploy and scale ML models in production environments",
      category: "AI & Machine Learning",
      level: "Advanced",
      duration: "10 weeks",
      xpReward: 950,
      aiRecommendationScore: 91,
      skillsLearned: ["MLOps", "Model Deployment", "Performance Monitoring"],
      prerequisites: ["Python", "Machine Learning Basics"],
      relevanceReason: "Next logical step in your AI/ML learning journey",
      icon: Cpu,
      color: "from-ai-accent to-electric-teal",
      difficulty: 9,
      popularity: 76,
      careerRelevance: 98,
      timeToComplete: 70,
      enrolledStudents: 5634,
      rating: 4.7,
      isAdaptive: true,
      hasAiTutor: true,
      supportsVR: true
    },
    {
      id: "system-design",
      title: "Scalable System Design",
      description: "Learn to design and architect large-scale distributed systems",
      category: "Software Engineering",
      level: "Advanced",
      duration: "6 weeks",
      xpReward: 700,
      aiRecommendationScore: 88,
      skillsLearned: ["System Architecture", "Scalability Patterns", "Database Design"],
      prerequisites: ["Backend Development", "Database Knowledge"],
      relevanceReason: "Critical for senior development roles",
      icon: Database,
      color: "from-cyber-blue to-neural-blue",
      difficulty: 8,
      popularity: 82,
      careerRelevance: 91,
      timeToComplete: 42,
      enrolledStudents: 7123,
      rating: 4.6,
      isAdaptive: false,
      hasAiTutor: true,
      supportsVR: false
    },
    {
      id: "ux-psychology",
      title: "Psychology in UX Design",
      description: "Understanding user behavior and cognitive principles in design",
      category: "Design",
      level: "Intermediate",
      duration: "5 weeks",
      xpReward: 550,
      aiRecommendationScore: 76,
      skillsLearned: ["User Psychology", "Cognitive Load Theory", "Behavioral Design"],
      prerequisites: ["Design Fundamentals"],
      relevanceReason: "Complements your technical skills with design thinking",
      icon: Palette,
      color: "from-electric-teal to-ai-accent",
      difficulty: 6,
      popularity: 71,
      careerRelevance: 74,
      timeToComplete: 35,
      enrolledStudents: 4567,
      rating: 4.5,
      isAdaptive: true,
      hasAiTutor: false,
      supportsVR: false
    },
    {
      id: "blockchain-dev",
      title: "Blockchain Development Fundamentals",
      description: "Build decentralized applications and smart contracts",
      category: "Blockchain",
      level: "Intermediate",
      duration: "7 weeks",
      xpReward: 650,
      aiRecommendationScore: 82,
      skillsLearned: ["Smart Contracts", "DApp Development", "Web3 Integration"],
      prerequisites: ["JavaScript", "Backend Development"],
      relevanceReason: "Emerging technology with high career potential",
      icon: Shield,
      color: "from-neural-blue to-cyber-blue",
      difficulty: 7,
      popularity: 68,
      careerRelevance: 85,
      timeToComplete: 49,
      enrolledStudents: 3421,
      rating: 4.4,
      isAdaptive: false,
      hasAiTutor: true,
      supportsVR: false
    }
  ];

  // AI-generated learning paths
  const learningPaths: LearningPath[] = [
    {
      id: "fullstack-ai",
      name: "Full-Stack AI Developer",
      description: "Complete path from frontend to AI-powered backend systems",
      courses: smartCourses.slice(0, 4),
      totalDuration: "6 months",
      difficulty: "Advanced",
      careerAlignment: 96,
      progress: 34,
      nextMilestone: "Complete React Mastery",
      icon: Brain,
      color: "from-electric-teal to-cyber-blue"
    },
    {
      id: "ml-engineer",
      name: "Machine Learning Engineer",
      description: "Specialized path for production ML systems",
      courses: [smartCourses[0], smartCourses[2], smartCourses[3]],
      totalDuration: "5 months",
      difficulty: "Expert",
      careerAlignment: 94,
      progress: 12,
      nextMilestone: "Start Advanced AI Prompt Engineering",
      icon: Cpu,
      color: "from-ai-accent to-neural-blue"
    },
    {
      id: "tech-leader",
      name: "Technology Leadership",
      description: "Develop technical and leadership skills for senior roles",
      courses: [smartCourses[1], smartCourses[3], smartCourses[4]],
      totalDuration: "4 months",
      difficulty: "Advanced",
      careerAlignment: 89,
      progress: 0,
      nextMilestone: "Begin Leadership Fundamentals",
      icon: Target,
      color: "from-cyber-blue to-electric-teal"
    }
  ];

  // Filter courses based on selection
  const getFilteredCourses = () => {
    let filtered = smartCourses;

    if (searchQuery) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.skillsLearned.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    switch (selectedFilter) {
      case "recommended":
        return filtered.sort((a, b) => b.aiRecommendationScore - a.aiRecommendationScore);
      case "trending":
        return filtered.sort((a, b) => b.popularity - a.popularity);
      case "career":
        return filtered.sort((a, b) => b.careerRelevance - a.careerRelevance);
      case "beginner":
        return filtered.filter(course => course.level === "Beginner");
      case "intermediate":
        return filtered.filter(course => course.level === "Intermediate");
      case "advanced":
        return filtered.filter(course => course.level === "Advanced");
      default:
        return filtered;
    }
  };

  // AI Advisor Dialog
  const AiAdvisorDialog = () => {
    const [messages, setMessages] = useState([
      {
        id: 1,
        type: 'ai',
        content: `Hi ${userProfile.name}! I'm your AI learning advisor. Based on your progress and goals, I've analyzed your learning patterns. What would you like to explore today?`,
        timestamp: new Date()
      }
    ]);
    const [inputMessage, setInputMessage] = useState("");

    const sendMessage = () => {
      if (!inputMessage.trim()) return;

      const userMessage = {
        id: messages.length + 1,
        type: 'user',
        content: inputMessage,
        timestamp: new Date()
      };

      const aiResponse = {
        id: messages.length + 2,
        type: 'ai',
        content: getAiResponse(inputMessage),
        timestamp: new Date()
      };

      setMessages([...messages, userMessage, aiResponse]);
      setInputMessage("");
    };

    const getAiResponse = (input: string): string => {
      const lowerInput = input.toLowerCase();
      
      if (lowerInput.includes('recommend') || lowerInput.includes('suggest')) {
        return "Based on your learning style and goals, I highly recommend starting with 'Advanced AI Prompt Engineering'. It's 98% aligned with your interests and will give you immediate practical skills. Should I create a custom learning schedule for you?";
      }
      
      if (lowerInput.includes('time') || lowerInput.includes('schedule')) {
        return "Perfect! Given your preference for evening learning and current pace, I suggest 3-4 hours per week. This would let you complete the AI Prompt Engineering course in 2 weeks. I can send you personalized reminders and adjust the difficulty based on your progress.";
      }
      
      if (lowerInput.includes('career') || lowerInput.includes('job')) {
        return "Excellent question! Your 'Full-Stack AI Developer' path has 96% career alignment. Companies are actively seeking developers with your skill combination. The ML production course especially will set you apart - only 23% of developers have those skills.";
      }
      
      return "I understand you're looking for guidance. I can help you with course recommendations, career planning, learning schedules, or skill gap analysis. What specific area interests you most?";
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl h-[600px] bg-gradient-to-br from-background to-neural-blue/5 border-electric-teal/30">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-teal to-cyber-blue flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">AI Learning Advisor</h3>
                <p className="text-sm text-foreground/80">Powered by your Twin's insights</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowAiAdvisor(false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="flex flex-col h-[480px]">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${
                    message.type === 'user' 
                      ? 'bg-electric-teal text-white' 
                      : 'bg-muted/50 border border-electric-teal/20'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Input
                placeholder="Ask me about courses, career paths, or learning strategies..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                className="flex-1"
              />
              <Button onClick={sendMessage} className="bg-gradient-to-r from-electric-teal to-cyber-blue">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      {/* Header with AI Insights */}
      <div className="bg-gradient-to-br from-background via-neural-blue/3 to-electric-teal/5 rounded-xl p-4 sm:p-6 border border-electric-teal/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-electric-teal to-cyber-blue bg-clip-text text-transparent mb-2">
              Smart Learning Hub
            </h1>
            <p className="text-foreground/80 mb-4">
              AI-powered courses tailored to your learning style and career goals
            </p>
            
            {/* Quick Stats */}
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electric-teal to-cyber-blue flex items-center justify-center">
                  <Star className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium">{userProfile.level}</p>
                  <p className="text-xs text-foreground/80">Current Level</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-ai-accent to-neural-blue flex items-center justify-center">
                  <Target className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium">{userProfile.xp}/{userProfile.nextLevelXp} XP</p>
                  <p className="text-xs text-foreground/80">Progress</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyber-blue to-electric-teal flex items-center justify-center">
                  <Award className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium">{userProfile.completedCourses} courses</p>
                  <p className="text-xs text-foreground/80">Completed</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={() => setShowAiAdvisor(true)}
              className="bg-gradient-to-r from-electric-teal to-cyber-blue text-white"
            >
              <Brain className="h-4 w-4 mr-2" />
              Ask AI Advisor
            </Button>
            
            <Button variant="outline" className="border-electric-teal/30 text-electric-teal hover:bg-electric-teal/10">
              <BarChart3 className="h-4 w-4 mr-2" />
              Learning Analytics
            </Button>
          </div>
        </div>
        
        {/* XP Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Level Progress</span>
            <span className="text-sm text-foreground/80">
              {Math.round((userProfile.xp / userProfile.nextLevelXp) * 100)}%
            </span>
          </div>
          <Progress 
            value={(userProfile.xp / userProfile.nextLevelXp) * 100} 
            className="h-2"
          />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'courses', label: 'Smart Courses', icon: BookOpen },
          { id: 'paths', label: 'Learning Paths', icon: Target },
          { id: 'advisor', label: 'AI Advisor', icon: Brain }
        ].map((tab) => (
          <Button
            key={tab.id}
            variant={activeView === tab.id ? "default" : "outline"}
            onClick={() => setActiveView(tab.id as any)}
            className={activeView === tab.id ? "bg-gradient-to-r from-electric-teal to-cyber-blue text-white" : "border-electric-teal/30 text-electric-teal hover:bg-electric-teal/10"}
          >
            <tab.icon className="h-4 w-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Search and Filters */}
      {activeView === 'courses' && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-foreground/80" />
            <Input
              placeholder="Search courses by skill, topic, or technology..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'recommended', label: 'AI Recommended', icon: Sparkles },
              { id: 'trending', label: 'Trending', icon: TrendingUp },
              { id: 'career', label: 'Career Focused', icon: Briefcase },
              { id: 'beginner', label: 'Beginner', icon: Users },
              { id: 'intermediate', label: 'Intermediate', icon: Target },
              { id: 'advanced', label: 'Advanced', icon: Award }
            ].map((filter) => (
              <Button
                key={filter.id}
                variant={selectedFilter === filter.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter(filter.id)}
                className={selectedFilter === filter.id 
                  ? "bg-gradient-to-r from-electric-teal to-cyber-blue text-white" 
                  : "border-electric-teal/30 text-electric-teal hover:bg-electric-teal/10"
                }
              >
                <filter.icon className="h-3 w-3 mr-1" />
                {filter.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      {activeView === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Course Grid */}
          <div className="lg:col-span-2 space-y-4">
            {getFilteredCourses().map((course) => {
              const Icon = course.icon;
              return (
                <Card 
                  key={course.id} 
                  className="hover:shadow-lg hover:shadow-electric-teal/20 transition-all duration-300 cursor-pointer bg-gradient-to-r from-background to-neural-blue/3 border-electric-teal/20"
                  onClick={() => setSelectedCourse(course)}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                      {/* Course Icon and Basic Info */}
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{course.title}</h3>
                            <Badge className="bg-electric-teal/10 text-electric-teal border-electric-teal/30">
                              {course.aiRecommendationScore}% Match
                            </Badge>
                            {course.isAdaptive && (
                              <Badge variant="outline" className="border-ai-accent/30 text-ai-accent">
                                <Brain className="h-3 w-3 mr-1" />
                                Adaptive
                              </Badge>
                            )}
                          </div>
                          
                          <p className="text-foreground/80 text-sm mb-3">{course.description}</p>
                          
                          <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/80">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {course.duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {course.level}
                            </span>
                            <span className="flex items-center gap-1">
                              <Award className="h-3 w-3" />
                              {course.xpReward} XP
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {course.enrolledStudents.toLocaleString()} students
                            </span>
                          </div>
                          
                          {course.progress && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-medium">Progress</span>
                                <span className="text-xs text-foreground/80">{course.progress}%</span>
                              </div>
                              <Progress value={course.progress} className="h-1" />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* AI Recommendation Panel */}
                      <div className="lg:w-80 bg-gradient-to-br from-electric-teal/5 to-cyber-blue/5 rounded-lg p-4 border border-electric-teal/20">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="h-4 w-4 text-electric-teal" />
                          <span className="text-sm font-medium">AI Insights</span>
                        </div>
                        
                        <p className="text-xs text-foreground/80 mb-3">{course.relevanceReason}</p>
                        
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="text-center">
                            <div className="text-lg font-bold text-electric-teal">{course.careerRelevance}%</div>
                            <div className="text-xs text-foreground/80">Career Relevance</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-cyber-blue">{course.difficulty}/10</div>
                            <div className="text-xs text-foreground/80">Difficulty</div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="text-xs font-medium">Skills You'll Learn:</div>
                          <div className="flex flex-wrap gap-1">
                            {course.skillsLearned.slice(0, 3).map((skill, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs border-electric-teal/30 text-electric-teal">
                                {skill}
                              </Badge>
                            ))}
                            {course.skillsLearned.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{course.skillsLearned.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-electric-teal/20">
                      <div className="flex items-center gap-4">
                        {course.hasAiTutor && (
                          <div className="flex items-center gap-1 text-xs text-electric-teal">
                            <Brain className="h-3 w-3" />
                            AI Tutor
                          </div>
                        )}
                        {course.supportsVR && (
                          <div className="flex items-center gap-1 text-xs text-cyber-blue">
                            <Eye className="h-3 w-3" />
                            VR Ready
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-xs text-foreground/80">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {course.rating}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {course.progress ? (
                          <Button size="sm" className="bg-gradient-to-r from-electric-teal to-cyber-blue">
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Continue Learning
                          </Button>
                        ) : (
                          <Button size="sm" className="bg-gradient-to-r from-electric-teal to-cyber-blue">
                            <Plus className="h-4 w-4 mr-2" />
                            Start Course
                          </Button>
                        )}
                        <Button variant="outline" size="sm" className="border-electric-teal/30 text-electric-teal">
                          Preview
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          {/* Sidebar with Recommendations */}
          <div className="space-y-4">
            {/* Personal Learning Assistant */}
            <Card className="bg-gradient-to-br from-electric-teal/5 to-cyber-blue/5 border-electric-teal/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Brain className="h-4 w-4 text-electric-teal" />
                  Your Learning DNA
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-xs font-medium mb-1">Learning Style</div>
                  <div className="text-xs text-foreground/80">{userProfile.learningStyle}</div>
                </div>
                <div>
                  <div className="text-xs font-medium mb-1">Optimal Study Time</div>
                  <div className="text-xs text-foreground/80">{userProfile.preferredTime}</div>
                </div>
                <div>
                  <div className="text-xs font-medium mb-1">Top Strengths</div>
                  <div className="flex flex-wrap gap-1">
                    {userProfile.strengths.map((strength, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs border-electric-teal/30 text-electric-teal">
                        {strength}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Skill Gap Analysis */}
            <Card className="bg-gradient-to-br from-ai-accent/5 to-neural-blue/5 border-ai-accent/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Target className="h-4 w-4 text-ai-accent" />
                  Skill Gap Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-xs text-foreground/80 mb-3">
                  Based on your career goals, here are the most impactful skills to develop:
                </div>
                {[
                  { skill: "Advanced React Patterns", gap: 70, priority: "High" },
                  { skill: "Machine Learning Operations", gap: 85, priority: "High" },
                  { skill: "System Design", gap: 60, priority: "Medium" }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{item.skill}</span>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          item.priority === "High" 
                            ? "border-red-300 text-red-600" 
                            : "border-yellow-300 text-yellow-600"
                        }`}
                      >
                        {item.priority}
                      </Badge>
                    </div>
                    <Progress value={100 - item.gap} className="h-1" />
                  </div>
                ))}
              </CardContent>
            </Card>
            
            {/* Weekly Challenge */}
            <Card className="bg-gradient-to-br from-cyber-blue/5 to-electric-teal/5 border-cyber-blue/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Zap className="h-4 w-4 text-cyber-blue" />
                  This Week's Challenge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs font-medium mb-2">Complete 3 AI Prompt Labs</div>
                <div className="text-xs text-foreground/80 mb-3">
                  Boost your AI interaction skills with hands-on exercises
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs">Progress</span>
                  <span className="text-xs">1/3</span>
                </div>
                <Progress value={33} className="h-1 mb-3" />
                <Button size="sm" className="w-full bg-gradient-to-r from-cyber-blue to-electric-teal">
                  <PlayCircle className="h-3 w-3 mr-1" />
                  Start Challenge
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Learning Paths View */}
      {activeView === 'paths' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {learningPaths.map((path) => {
            const Icon = path.icon;
            return (
              <Card key={path.id} className="hover:shadow-lg hover:shadow-electric-teal/20 transition-all duration-300 bg-gradient-to-br from-background to-neural-blue/3 border-electric-teal/20">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${path.color} flex items-center justify-center`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{path.name}</h3>
                      <p className="text-sm text-foreground/80">{path.description}</p>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-electric-teal">{path.careerAlignment}%</div>
                      <div className="text-xs text-foreground/80">Career Alignment</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-cyber-blue">{path.totalDuration}</div>
                      <div className="text-xs text-foreground/80">Duration</div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Progress</span>
                      <span className="text-sm text-foreground/80">{path.progress}%</span>
                    </div>
                    <Progress value={path.progress} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Course Sequence</div>
                    {path.courses.slice(0, 3).map((course, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center text-white ${
                          idx === 0 ? 'bg-electric-teal' : idx === 1 ? 'bg-cyber-blue' : 'bg-muted'
                        }`}>
                          {idx + 1}
                        </div>
                        <span className={idx === 0 ? 'font-medium' : 'text-foreground/80'}>
                          {course.title}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="pt-2">
                    <div className="text-xs text-foreground/80 mb-2">Next Milestone:</div>
                    <div className="text-xs font-medium">{path.nextMilestone}</div>
                  </div>
                  
                  <Button className="w-full bg-gradient-to-r from-electric-teal to-cyber-blue">
                    {path.progress > 0 ? (
                      <>
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Continue Path
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Start Learning Path
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* AI Advisor View */}
      {activeView === 'advisor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-[600px] bg-gradient-to-br from-background to-neural-blue/3 border-electric-teal/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-electric-teal" />
                  AI Learning Advisor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-electric-teal to-cyber-blue flex items-center justify-center mx-auto mb-4">
                    <Brain className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Your Personal AI Learning Coach</h3>
                  <p className="text-foreground/80 mb-6 max-w-md mx-auto">
                    Get personalized guidance, study plans, and insights powered by your Twin's understanding of your learning patterns.
                  </p>
                  <Button 
                    onClick={() => setShowAiAdvisor(true)}
                    className="bg-gradient-to-r from-electric-teal to-cyber-blue text-white"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Start Conversation
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-electric-teal/5 to-cyber-blue/5 border-electric-teal/30">
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Create study schedule",
                  "Analyze learning patterns",
                  "Find skill gaps",
                  "Career path guidance",
                  "Course recommendations"
                ].map((action, idx) => (
                  <Button 
                    key={idx}
                    variant="ghost" 
                    className="w-full justify-start text-left hover:bg-electric-teal/10"
                    onClick={() => setShowAiAdvisor(true)}
                  >
                    <ChevronRight className="h-3 w-3 mr-2" />
                    {action}
                  </Button>
                ))}
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-ai-accent/5 to-neural-blue/5 border-ai-accent/30">
              <CardHeader>
                <CardTitle className="text-sm">Recent Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-xs">
                  <div className="font-medium mb-1">🎯 Optimal Learning Time</div>
                  <div className="text-foreground/80">Your productivity peaks at 7-9 PM based on completion patterns</div>
                </div>
                <div className="text-xs">
                  <div className="font-medium mb-1">🚀 Strength Pattern</div>
                  <div className="text-foreground/80">You excel in hands-on projects vs theoretical content</div>
                </div>
                <div className="text-xs">
                  <div className="font-medium mb-1">📈 Progress Trend</div>
                  <div className="text-foreground/80">Learning velocity increased 34% this month</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* AI Advisor Dialog */}
      {showAiAdvisor && <AiAdvisorDialog />}
    </div>
  );
};

export default SmartCourses;
