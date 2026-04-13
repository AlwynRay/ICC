import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, BookOpen, Brain, FileText, MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "919860450933";
const LOGO_URL = "https://customer-assets.emergentagent.com/job_digital-coaching-1/artifacts/7112geyp_Screenshot%202025-07-24%20173324.png";
const WHATSAPP_MSG = encodeURIComponent("Hi! I'm interested in ICC Coaching Classes. Please share details.");

export default function Navbar({ transparent = false }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "AI Assistant", href: "/ai-assistant", icon: Brain },
    { label: "Notes", href: "/notes", icon: BookOpen },
    { label: "Test Papers", href: "/test-papers", icon: FileText },
  ];

  return (
    <nav
      data-testid="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        transparent
          ? "bg-white/70 backdrop-blur-xl backdrop-saturate-150 border-b border-white/40 shadow-sm"
          : "bg-white border-b border-slate-200 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
            <img src={LOGO_URL} alt="ICC Logo" className="h-10 w-auto object-contain" />
            <span className="text-slate-950 font-bold text-lg tracking-tight font-['Outfit'] hidden sm:block">
              Indian Coaching Classes
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                data-testid={`nav-link-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-700 rounded-lg transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="nav-whatsapp-cta"
              className="ml-3 px-5 py-2.5 bg-[#25D366] text-white text-sm font-bold rounded-full hover:bg-[#1fb855] transition-all duration-200 flex items-center gap-2"
            >
              <MessageCircle size={16} />
              WhatsApp Us
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            data-testid="nav-mobile-toggle"
            className="md:hidden p-2 text-slate-700"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 border-t border-slate-100 mt-2 pt-3" data-testid="mobile-menu">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block mx-4 mt-3 px-5 py-3 bg-[#25D366] text-white text-sm font-bold rounded-full text-center"
            >
              WhatsApp Us
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
