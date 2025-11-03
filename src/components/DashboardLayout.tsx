import { useState, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import {
  User,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
  Archive,
  MoreHorizontal,
  ArrowRight,
  Trophy,
  UserCircle,
  CreditCard,
  Bell,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);

  const navigationItems = useMemo(
    () => [
      {
        name: "Capture Your Personality",
        href: "/train-your-twin-app/milestones",
        icon: (props: any) => (
          <img
            src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F0fb538707ff246ea959191443a319ae0?format=webp&width=800"
            alt="Living CV"
            {...props}
          />
        ),
        // active when path starts with the href
        current: location.pathname.startsWith("/train-your-twin-app/milestones"),
        bgColor: "bg-electric-teal/5 hover:bg-electric-teal/10",
      },
      {
        name: "Courses",
        href: "/train-your-twin-app/courses",
        icon: GraduationCap,
        current: location.pathname.startsWith("/train-your-twin-app/courses"),
        locked: false,
        bgColor: "bg-logo-blue/5 hover:bg-logo-blue/10",
      },
      {
        name: "Volumes",
        href: "/train-your-twin-app/volumes",
        icon: Archive,
        current: location.pathname.startsWith("/train-your-twin-app/volumes"),
        bgColor: "bg-cyber-blue/5 hover:bg-cyber-blue/10",
      },
      {
        name: "Analytics",
        href: "/train-your-twin-app/analytics",
        icon: BarChart3,
        current: location.pathname.startsWith("/train-your-twin-app/analytics"),
        bgColor: "bg-gradient-start/5 hover:bg-gradient-start/10",
      },
    ],
    [location.pathname],
  );

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Top Header */}
      <header className="bg-gradient-to-r from-logo-teal/8 via-electric-teal/5 to-neural-blue/8 border-b border-logo-teal/20 sticky top-0 z-40 shadow-lg shadow-logo-teal/10 flex-shrink-0 backdrop-blur-sm">
        <div className="header-container mx-auto max-w-4xl px-2 sm:px-3 lg:px-6 xl:px-8">
          <div className="flex h-16 sm:h-18 lg:h-20 xl:h-24 items-center justify-between gap-4 lg:gap-8">
            {/* Logo + Twin Home */}
            <div className="flex items-center space-x-2 sm:space-x-4 lg:space-x-6 xl:space-x-8">
              <Link
                to="/"
                className="flex items-center hover:opacity-80 transition-opacity duration-150"
              >
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F4a7a6514fd9745e39ed72bb4e2406e93%2Fc431444156984e9699826882fee07f4a?format=webp&width=800"
                  alt="Anansi AI"
                  className="responsive-logo header-logo h-10 w-10 sm:h-12 sm:w-12 lg:h-16 lg:w-16 xl:h-20 xl:w-20 2xl:h-24 2xl:w-24"
                />
              </Link>
              <Link
                to="/train-your-twin-app"
                title="Living CV"
                aria-label="Living CV"
                className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex items-center justify-center text-white font-bold text-sm lg:text-base shadow-lg ring-2 ring-ai-accent/30 cursor-pointer hover:ring-ai-accent/50 transition-all duration-200"
              >
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F0fb538707ff246ea959191443a319ae0?format=webp&width=800"
                  alt="Living CV"
                  className="w-6 h-6 rounded-full object-cover"
                />
              </Link>

              <Link
                to="/train-your-twin-app"
                className="hidden sm:inline-block ml-1 text-sm font-medium text-foreground hover:text-electric-teal"
              >
                Living CV
              </Link>

            </div>

            {/* Navigation Section */}
            <div className="flex-1 flex justify-start max-w-4xl mx-auto px-2 lg:pl-6">
              {/* Desktop Navigation */}
              <nav className="hidden lg:flex space-x-3 2xl:space-x-4">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`
                        flex items-center space-x-1 lg:space-x-1 px-2 lg:px-2 py-2 rounded-lg text-xs 2xl:text-sm font-medium group font-poppins min-h-[36px] touch-manipulation
                        ${
                          item.current
                            ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                            : item.locked
                              ? "text-foreground/80 cursor-not-allowed"
                              : `text-foreground ${item.bgColor}`
                        }
                      `}
                      onClick={(e) => {
                        if (item.locked) {
                          e.preventDefault();
                        }
                      }}
                    >
                                            <span
                        className={`${item.locked ? "opacity-50" : ""} whitespace-nowrap text-xs 2xl:text-sm font-medium`}
                      >
                        {item.name}
                      </span>
                      {item.locked && (
                        <div className="w-3 h-3 rounded-full border border-muted-foreground/30 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Tablet Navigation - Enhanced Horizontal Scroll */}
              <nav
                className="hidden md:flex lg:hidden overflow-x-auto scrollbar-hide pb-1"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <div className="flex space-x-3 min-w-max px-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`
                          flex flex-col items-center px-2 py-2 rounded-xl text-xs font-medium min-w-[4rem] font-poppins touch-manipulation min-h-[48px]
                          ${
                            item.current
                              ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                              : item.locked
                                ? "text-foreground/80 cursor-not-allowed"
                                : `text-foreground ${item.bgColor}`
                          }
                        `}
                        onClick={(e) => {
                          if (item.locked) {
                            e.preventDefault();
                          }
                        }}
                      >
                                                <span
                          className={`${item.locked ? "opacity-50" : ""} text-center leading-tight text-[11px] font-medium`}
                        >
                          {item.name}
                        </span>
                        {item.locked && (
                          <div className="w-2 h-2 rounded-full border border-muted-foreground/30 flex items-center justify-center mt-1">
                            <div className="w-0.5 h-0.5 rounded-full bg-muted-foreground/30" />
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-3 sm:space-x-4 lg:space-x-6">

              {/* Enhanced User Menu */}
              <div className="flex items-center space-x-2 lg:space-x-3">
                {/* Notification Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="relative hover:bg-gray-100 p-2 rounded-xl"
                      title="Notifications"
                    >
                      <Bell className="h-5 w-5 text-foreground" />
                      {/* Notification badge */}
                      <span className="absolute -top-1 -right-1 h-3 w-3 bg-electric-teal rounded-full flex items-center justify-center">
                        <span className="text-xs text-white font-bold">4</span>
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          Notifications
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {showAllNotifications ? "4" : "2"} new
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {/* First 2 Notifications - Always Visible */}
                    <DropdownMenuItem className="flex flex-col items-start p-3 space-y-1">
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-medium text-gray-800 dark:text-gray-100">
                          Twin Training Complete
                        </span>
                        <span className="text-xs text-muted-foreground">
                          2m ago
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        Your AI Twin has completed the morning creativity
                        session training.
                      </p>
                      <div className="w-2 h-2 bg-electric-teal rounded-full"></div>
                    </DropdownMenuItem>

                    <DropdownMenuItem className="flex flex-col items-start p-3 space-y-1">
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-medium text-gray-800 dark:text-gray-100">
                          New Course Available
                        </span>
                        <span className="text-xs text-muted-foreground">
                          1h ago
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        Advanced Problem Solving techniques course is now
                        available in your library.
                      </p>
                      <div className="w-2 h-2 bg-neural-blue rounded-full"></div>
                    </DropdownMenuItem>

                    {/* Additional 2 Notifications - Shown when expanded */}
                    {showAllNotifications && (
                      <>
                        <DropdownMenuItem className="flex flex-col items-start p-3 space-y-1">
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xs font-medium text-gray-800 dark:text-gray-100">
                              Weekly Analytics Ready
                            </span>
                            <span className="text-xs text-muted-foreground">
                              3h ago
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-300">
                            Your weekly Twin performance analytics report is
                            ready for review.
                          </p>
                          <div className="w-2 h-2 bg-ai-accent rounded-full"></div>
                        </DropdownMenuItem>

                        <DropdownMenuItem className="flex flex-col items-start p-3 space-y-1">
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xs font-medium text-gray-800 dark:text-gray-100">
                              Twin Download Ready
                            </span>
                            <span className="text-xs text-muted-foreground">
                              5h ago
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-300">
                            Your personalized AI Twin is ready for download to
                            your device.
                          </p>
                          <div className="w-2 h-2 bg-logo-blue rounded-full"></div>
                        </DropdownMenuItem>
                      </>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-center"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowAllNotifications(!showAllNotifications);
                      }}
                      onSelect={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <span className="text-xs text-electric-teal hover:text-electric-teal/80 cursor-pointer w-full">
                        {showAllNotifications
                          ? "Show less"
                          : "View all notifications"}
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex items-center justify-center text-white font-bold text-sm lg:text-base shadow-lg ring-2 ring-ai-accent/30 cursor-pointer hover:ring-ai-accent/50 transition-all duration-200">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-xs font-semibold leading-none text-gray-900 dark:text-white">
                          {user?.name}
                        </p>
                        <p className="text-xs leading-none text-gray-600 dark:text-gray-300">
                          {user?.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <UserCircle className="mr-2 h-3 w-3" />
                        <span>Living CV</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app/settings"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <Settings className="mr-2 h-3 w-3" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app/analytics"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <BarChart3 className="mr-2 h-3 w-3" />
                        <span>Analytics</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        to="/train-your-twin-app/courses"
                        className="text-xs font-medium text-gray-800 dark:text-gray-100 hover:text-electric-teal cursor-pointer"
                      >
                        <BookOpen className="mr-2 h-3 w-3" />
                        <span>Courses</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => { logout(); navigate("/"); }}
                      className="text-xs font-medium text-red-600 hover:text-red-700 focus:text-red-700 cursor-pointer"
                    >
                      <LogOut className="mr-2 h-3 w-3" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Enhanced Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden relative p-3 min-h-[44px] min-w-[44px] rounded-xl hover:bg-gray-100 touch-manipulation"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5 text-foreground" />
                ) : (
                  <Menu className="h-5 w-5 text-foreground" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-gradient-to-b from-background to-logo-teal/8 shadow-lg">
            <div className="px-4 py-3 space-y-2 max-h-[70vh] overflow-y-auto">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`
                      flex items-center space-x-4 px-4 py-4 rounded-xl text-base font-medium touch-manipulation min-h-[60px] font-poppins
                      ${
                        item.current
                          ? "bg-gradient-to-r from-electric-teal/10 to-neural-blue/10 text-electric-teal border border-electric-teal/20"
                          : item.locked
                            ? "text-foreground/80 cursor-not-allowed bg-gray-100"
                            : `text-foreground ${item.bgColor}`
                      }
                    `}
                    onClick={(e) => {
                      if (item.locked) {
                        e.preventDefault();
                      } else {
                        setMobileMenuOpen(false);
                      }
                    }}
                  >
                    <div
                      className={`p-3 rounded-xl ${
                        item.current
                          ? "bg-white/20"
                          : item.locked
                            ? "bg-gray-200"
                            : "bg-gray-100"
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 ${item.locked ? "opacity-50" : item.current ? "text-white" : "text-blue-500"}`}
                      />
                    </div>
                    <div className="flex-1">
                      <span
                        className={`${item.locked ? "opacity-50" : ""} font-semibold`}
                      >
                        {item.name}
                      </span>
                      {item.name === "My Twin" && (
                        <p className="text-xs opacity-70 mt-0.5">
                          Your AI assistant
                        </p>
                      )}
                      {item.name === "Courses" && (
                        <p className="text-xs opacity-70 mt-0.5">
                          Skill development
                        </p>
                      )}
                    </div>
                    {item.locked && (
                      <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                      </div>
                    )}
                    {!item.locked && !item.current && (
                      <ArrowRight className="h-4 w-4 text-foreground/80" />
                    )}
                  </Link>
                );
              })}

              {/* Mobile user actions */}
              <div className="pt-3 border-t border-border/50 mt-3">
                <Link
                  to="/"
                  className="flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-gray-100 touch-manipulation min-h-[48px]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="p-2 rounded-lg bg-muted/30">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold">Back to AnansiAI</span>
                    <p className="text-xs opacity-70 mt-0.5">Marketing site</p>
                  </div>
                  <ArrowRight className="h-3 w-3 text-foreground/80" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Global toasts */}
      <Toaster />

      {/* Main content */}
      <main
        className="flex-1 bg-gradient-to-br from-logo-teal/8 via-neural-blue/6 via-electric-teal/5 to-logo-blue/7 overflow-y-auto min-h-0"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8 pb-8 sm:pb-12">
          <div className="w-full">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
