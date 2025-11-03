import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Cpu, ChevronDown, ArrowLeft, ArrowRight, Brain } from "lucide-react";

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname === path;

  const goBack = () => {
    navigate(-1);
  };

  const goForward = () => {
    navigate(1);
  };

  const toggleDropdown = (dropdown: string) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  const closeDropdowns = () => {
    setActiveDropdown(null);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdowns();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex h-16 sm:h-20 items-center justify-between">
          {/* Back/Forward buttons + Logo */}
          <div className="flex items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center hover:opacity-80 transition-opacity duration-100">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2F4a7a6514fd9745e39ed72bb4e2406e93%2Fc431444156984e9699826882fee07f4a?format=webp&width=800"
                alt="Anansi AI"
                className="h-12 w-12 sm:h-16 sm:w-16"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6" ref={dropdownRef}>
            {/* Products Dropdown */}
            <div className="relative group">
              <button
                onClick={() => toggleDropdown('products')}
                className={`flex items-center space-x-1 text-foreground transition-colors duration-150 py-2 px-4 rounded-lg border-2 text-sm font-medium ${
                  activeDropdown === 'products'
                    ? 'text-logo-teal border-logo-teal/70 bg-logo-teal/5'
                    : 'hover:text-logo-teal border-logo-teal/30 hover:border-logo-teal/70 hover:bg-logo-teal/5'
                }`}
              >
                <span className="font-semibold">Products</span>
                <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${
                  activeDropdown === 'products' ? 'rotate-180' : 'group-hover:rotate-180'
                }`} />
              </button>
              <div className={`absolute top-full left-0 mt-1 w-64 bg-background border rounded-lg shadow-lg transition-all duration-200 z-50 ${
                activeDropdown === 'products' ? 'opacity-100 visible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'
              }`}>
                <div className="p-2">
                  <Link
                    to="/products/student-twin"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                    onClick={closeDropdowns}
                  >
                    <div className="font-semibold text-sm text-foreground">Student Twin</div>
                    <div className="text-xs text-muted-foreground">
                      For learners of all ages
                    </div>
                  </Link>
                  <Link
                    to="/products/adult-twin"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                    onClick={closeDropdowns}
                  >
                    <div className="font-semibold text-sm text-foreground">Adult Twin</div>
                    <div className="text-xs text-muted-foreground">
                      Fast-track for professionals
                    </div>
                  </Link>
                  <Link
                    to="/products/enterprise-twin"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                    onClick={closeDropdowns}
                  >
                    <div className="font-semibold text-sm text-foreground">Enterprise Twin</div>
                    <div className="text-xs text-muted-foreground">
                      Scalable AI for teams
                    </div>
                  </Link>
                  <Link
                    to="/products/anansi-academy"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                    onClick={closeDropdowns}
                  >
                    <div className="font-semibold text-sm text-foreground">Anansi Academy</div>
                    <div className="text-xs text-muted-foreground">
                      Personalized learning & AI literacy
                    </div>
                  </Link>
                  <Link
                    to="/products/twin-workbench"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                    onClick={closeDropdowns}
                  >
                    <div className="font-semibold text-sm text-foreground">Twin Workbench</div>
                    <div className="text-xs text-muted-foreground">
                      Your AI's workspace
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Education Dropdown */}
            <div className="relative group">
              <button
                onClick={() => toggleDropdown('education')}
                className={`flex items-center space-x-1 text-foreground transition-colors duration-150 py-2 px-4 rounded-lg border-2 text-sm font-medium ${
                  activeDropdown === 'education'
                    ? 'text-logo-blue border-logo-blue/70 bg-logo-blue/5'
                    : 'hover:text-logo-blue border-logo-blue/30 hover:border-logo-blue/70 hover:bg-logo-blue/5'
                }`}
              >
                <span className="font-semibold">Education</span>
                <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${
                  activeDropdown === 'education' ? 'rotate-180' : 'group-hover:rotate-180'
                }`} />
              </button>
              <div className={`absolute top-full left-0 mt-1 w-56 bg-background border rounded-lg shadow-lg transition-all duration-200 z-50 ${
                activeDropdown === 'education' ? 'opacity-100 visible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'
              }`}>
                <div className="p-2">
                  <Link
                    to="/education"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    Overview
                  </Link>
                  <Link
                    to="/education/student-program"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    Student Program
                  </Link>
                  <Link
                    to="/education/adult-program"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    Adult Fast-Track Program
                  </Link>
                </div>
              </div>
            </div>

            {/* Company Dropdown */}
            <div className="relative group">
              <button
                onClick={() => toggleDropdown('company')}
                className={`flex items-center space-x-1 text-foreground transition-colors duration-150 py-2 px-4 rounded-lg border-2 text-sm font-medium ${
                  activeDropdown === 'company'
                    ? 'text-cyber-blue border-cyber-blue/70 bg-cyber-blue/5'
                    : 'hover:text-cyber-blue border-cyber-blue/30 hover:border-cyber-blue/70 hover:bg-cyber-blue/5'
                }`}
              >
                <span className="font-semibold">Company</span>
                <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${
                  activeDropdown === 'company' ? 'rotate-180' : 'group-hover:rotate-180'
                }`} />
              </button>
              <div className={`absolute top-full left-0 mt-1 w-48 bg-background border rounded-lg shadow-lg transition-all duration-200 z-50 ${
                activeDropdown === 'company' ? 'opacity-100 visible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'
              }`}>
                <div className="p-2">
                  <Link
                    to="/company/about"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    About Us
                  </Link>
                  <Link
                    to="/company/vision"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    Vision & Mission
                  </Link>
                  <Link
                    to="/contact"
                    className="block px-3 py-2 rounded-md hover:bg-muted transition-colors text-sm font-medium text-foreground"
                    onClick={closeDropdowns}
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Empty div for right side balance */}
          <div className="hidden md:block"></div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 -m-2 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden border-t">
            <div className="px-3 pt-3 pb-4 space-y-2">
              <div className="space-y-1">
                <div className="px-3 py-2 text-sm font-medium text-muted-foreground">
                  Products
                </div>
                <Link
                  to="/products/student-twin"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Student Twin
                </Link>
                <Link
                  to="/products/adult-twin"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Adult Twin
                </Link>
                <Link
                  to="/products/enterprise-twin"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Enterprise Twin
                </Link>
                <Link
                  to="/products/anansi-academy"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Anansi Academy
                </Link>
                <Link
                  to="/products/twin-workbench"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Twin Workbench
                </Link>
              </div>

              <div className="space-y-1">
                <div className="px-3 py-2 text-sm font-medium text-muted-foreground">
                  Education
                </div>
                <Link
                  to="/education"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Overview
                </Link>
                <Link
                  to="/education/student-program"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Student Program
                </Link>
                <Link
                  to="/education/adult-program"
                  className="block px-6 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                  onClick={() => setIsOpen(false)}
                >
                  Adult Program
                </Link>
              </div>

              <Link
                to="/company/about"
                className="block px-3 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors min-h-[44px] flex items-center"
                onClick={() => setIsOpen(false)}
              >
                Company
              </Link>

              {/* Train Twin demo moved to center of page */}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
