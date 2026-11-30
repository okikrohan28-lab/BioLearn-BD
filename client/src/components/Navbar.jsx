import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPapers } from '../services/contentService';
import {
  BookOpen,
  Menu,
  X,
  User,
  LogOut,
  ShieldAlert,
  Trophy,
  Crown,
  ChevronDown,
  Layers,
  TrendingUp,
  Award,
  BarChart2,
  FileText,
} from 'lucide-react';

export const Navbar = () => {
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [papersDropdownOpen, setPapersDropdownOpen] = useState(false);
  const [papers, setPapers] = useState([]);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    const fetchPapersList = async () => {
      try {
        const res = await getPapers();
        if (isMounted && res.data) {
          setPapers(res.data);
        }
      } catch (err) {
        // Silently handle if offline or loading
      }
    };
    fetchPapersList();
    return () => {
      isMounted = false;
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setPapersDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setPapersDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
      isActive
        ? 'bg-[#0F766E]/10 text-[#0F766E] font-semibold'
        : 'text-[#475569] hover:text-[#0F766E] hover:bg-[#0F766E]/5'
    }`;

  // Find 1st Paper and 2nd Paper from loaded papers
  const paper1 = papers.find(
    (p) =>
      p.title?.toLowerCase().includes('1st') ||
      p.title?.toLowerCase().includes('botany')
  ) || papers[0];

  const paper2 = papers.find(
    (p) =>
      p.title?.toLowerCase().includes('2nd') ||
      p.title?.toLowerCase().includes('zoology')
  ) || papers[1];

  const handleSelectPaper = (paperIndex) => {
    setPapersDropdownOpen(false);
    const targetPaper = paperIndex === 1 ? paper1 : paper2;
    if (targetPaper && targetPaper._id) {
      navigate(`/learn/${targetPaper._id}`);
    } else {
      navigate(`/learn?paper=${paperIndex}`);
    }
  };

  return (
    <nav className="border-b border-[#B8D8CF] bg-white/95 backdrop-blur sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Website Name */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0F766E] to-[#14B8A6] flex items-center justify-center text-white shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-[#0F766E] to-[#14B8A6] bg-clip-text text-transparent font-['Poppins']">
                BioLearn BD
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF]">
                {isAdmin ? 'Admin Console' : 'HSC Biology'}
              </span>
            </div>
          </Link>

          {/* ADMIN TOP NAVIGATION */}
          {isAdmin ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF] hover:bg-[#DCEAE3] transition"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Workspace</span>
              </Link>
              <Link
                to="/admin/analytics"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white text-[#134E4A] border border-[#B8D8CF] hover:bg-[#EAF3ED] transition"
              >
                <BarChart2 className="w-3.5 h-3.5 text-[#0F766E]" />
                <span className="hidden sm:inline">Analytics</span>
              </Link>
              <Link
                to="/admin/profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white text-[#134E4A] border border-[#B8D8CF] hover:bg-[#EAF3ED] transition"
              >
                <User className="w-3.5 h-3.5 text-[#0F766E]" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            /* STUDENT / FREE USER NAVIGATION */
            <>
              {/* Middle Navigation Items */}
              <div className="hidden md:flex items-center gap-1">
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>

                {/* Papers Dropdown with Exactly Two Papers */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setPapersDropdownOpen((prev) => !prev)}
                    className={`text-sm font-medium transition px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer ${
                      location.pathname.startsWith('/learn') ||
                      location.pathname.startsWith('/topic') ||
                      location.pathname.startsWith('/catalogue')
                        ? 'bg-[#0F766E]/10 text-[#0F766E] font-semibold'
                        : 'text-[#475569] hover:text-[#0F766E] hover:bg-[#0F766E]/5'
                    }`}
                  >
                    <span>Papers</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        papersDropdownOpen ? 'rotate-180 text-[#0F766E]' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {papersDropdownOpen && (
                    <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white border border-[#B8D8CF] shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-[#475569] tracking-wider border-b border-[#EAF3ED]">
                        Available Papers
                      </div>

                      {/* Paper 1 */}
                      <button
                        type="button"
                        onClick={() => handleSelectPaper(1)}
                        className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center text-[10px] font-bold group-hover:bg-[#0F766E] group-hover:text-white transition">
                            1
                          </span>
                          <span>Biology 1st Paper</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-normal">Botany</span>
                      </button>

                      {/* Paper 2 */}
                      <button
                        type="button"
                        onClick={() => handleSelectPaper(2)}
                        className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center text-[10px] font-bold group-hover:bg-[#0F766E] group-hover:text-white transition">
                            2
                          </span>
                          <span>Biology 2nd Paper</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-normal">Zoology</span>
                      </button>
                    </div>
                  )}
                </div>

                {isAuthenticated && (
                  <>
                    <NavLink to="/progress" className={navLinkClass}>
                      <TrendingUp className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Progress</span>
                    </NavLink>
                    <NavLink to="/performance-report" className={navLinkClass}>
                      <FileText className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Report</span>
                    </NavLink>
                  </>
                )}

                <NavLink to="/leaderboard" className={navLinkClass}>
                  <Award className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Leaderboard</span>
                </NavLink>

                <NavLink to="/challenges" className={navLinkClass}>
                  <Trophy className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Challenges</span>
                </NavLink>

                <NavLink to="/premium" className={navLinkClass}>
                  <Crown className="w-3.5 h-3.5 text-amber-600" />
                  <span>Premium</span>
                </NavLink>
              </div>

              {/* Right Side Navigation Actions */}
              <div className="hidden md:flex items-center gap-3">
                {isAuthenticated ? (
                  <div className="flex items-center gap-2.5">
                    <NavLink to="/profile" className={navLinkClass}>
                      <User className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>My Profile</span>
                    </NavLink>

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#475569] hover:text-rose-600 bg-[#F5F8F4] hover:bg-rose-50 rounded-lg border border-[#B8D8CF] hover:border-rose-200 transition cursor-pointer"
                      title="Logout"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/login"
                      className="px-3.5 py-1.5 text-xs font-medium text-[#0F766E] bg-[#EAF3ED] hover:bg-[#DCEAE3] rounded-lg border border-[#B8D8CF] transition"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#134E4A] rounded-lg shadow-xs transition"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Menu Hamburger */}
              <div className="flex md:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-[#EAF3ED] transition cursor-pointer"
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Drawer for Student / Free Visitor */}
      {!isAdmin && mobileMenuOpen && (
        <div className="md:hidden border-t border-[#B8D8CF] bg-white px-4 pt-3 pb-5 space-y-2">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <div className="py-1">
            <div className="text-[11px] font-bold text-[#475569] uppercase tracking-wider px-3 mb-1">
              Biology Papers
            </div>
            <button
              onClick={() => handleSelectPaper(1)}
              className="w-full text-left px-4 py-2 text-xs font-semibold text-[#134E4A] hover:bg-[#EAF3ED] rounded-lg flex items-center justify-between"
            >
              <span>1. Biology 1st Paper</span>
              <span className="text-[10px] text-slate-500">Botany</span>
            </button>
            <button
              onClick={() => handleSelectPaper(2)}
              className="w-full text-left px-4 py-2 text-xs font-semibold text-[#134E4A] hover:bg-[#EAF3ED] rounded-lg flex items-center justify-between"
            >
              <span>2. Biology 2nd Paper</span>
              <span className="text-[10px] text-slate-500">Zoology</span>
            </button>
          </div>

          {isAuthenticated && (
            <>
              <NavLink to="/progress" className={navLinkClass}>
                <TrendingUp className="w-4 h-4 text-[#0F766E]" />
                <span>Progress</span>
              </NavLink>
              <NavLink to="/performance-report" className={navLinkClass}>
                <FileText className="w-4 h-4 text-[#0F766E]" />
                <span>Performance Report</span>
              </NavLink>
            </>
          )}

          <NavLink to="/leaderboard" className={navLinkClass}>
            <Award className="w-4 h-4 text-[#0F766E]" />
            <span>Leaderboard</span>
          </NavLink>

          <NavLink to="/challenges" className={navLinkClass}>
            <Trophy className="w-4 h-4 text-[#0F766E]" />
            <span>Challenges</span>
          </NavLink>

          <NavLink to="/premium" className={navLinkClass}>
            <Crown className="w-4 h-4 text-amber-600" />
            <span>Premium</span>
          </NavLink>

          {isAuthenticated ? (
            <div className="pt-2 border-t border-[#EAF3ED] space-y-1">
              <NavLink to="/profile" className={navLinkClass}>
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-[#EAF3ED] grid grid-cols-2 gap-2">
              <Link
                to="/login"
                className="w-full text-center py-2 text-xs font-medium text-[#0F766E] bg-[#EAF3ED] rounded-lg border border-[#B8D8CF]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="w-full text-center py-2 text-xs font-medium text-white bg-[#0F766E] rounded-lg shadow-xs"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
