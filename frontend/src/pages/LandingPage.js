import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Marquee from "react-fast-marquee";
import {
  MessageCircle, Brain, BookOpen, FileText, ArrowRight,
  Star, Users, Trophy, Clock, Phone, CheckCircle2,
  GraduationCap, Target, Zap, ChevronRight, Send
} from "lucide-react";
import axios from "axios";
import Navbar from "@/components/Navbar";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const WHATSAPP_NUMBER = "919860450933";
const LOGO_URL = "https://customer-assets.emergentagent.com/job_digital-coaching-1/artifacts/7112geyp_Screenshot%202025-07-24%20173324.png";
const WHATSAPP_MSG = encodeURIComponent("Hi! I'm interested in ICC Coaching Classes. Please share details.");

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" }
  })
};

const testimonialImages = [
  "https://images.unsplash.com/photo-1544717305-2782549b5136?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNzl8MHwxfHNlYXJjaHwyfHxzdHVkZW50JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzc2MDY1ODg2fDA&ixlib=rb-4.1.0&q=85",
  "https://images.pexels.com/photos/36623195/pexels-photo-36623195.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNzl8MHwxfHNlYXJjaHw0fHxzdHVkZW50JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzc2MDY1ODg2fDA&ixlib=rb-4.1.0&q=85"
];

export default function LandingPage() {
  const [courses, setCourses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [results, setResults] = useState([]);
  const [formData, setFormData] = useState({ name: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, testimonialsRes, resultsRes] = await Promise.all([
          axios.get(`${API}/courses`),
          axios.get(`${API}/testimonials`),
          axios.get(`${API}/results`)
        ]);
        setCourses(coursesRes.data.courses);
        setTestimonials(testimonialsRes.data.testimonials);
        setResults(resultsRes.data.highlights);
      } catch (e) {
        console.error("Failed to fetch data", e);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error("Please fill name and phone number");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/inquiries`, formData);
      toast.success("Inquiry submitted! We'll contact you soon.");
      setFormData({ name: "", phone: "", message: "" });
    } catch (err) {
      toast.error("Failed to submit. Please try WhatsApp instead.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-white" data-testid="landing-page">
      <Navbar transparent />

      {/* Urgency Marquee */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-yellow-400" data-testid="urgency-banner">
        <Marquee speed={50} gradient={false} className="py-1.5">
          <span className="mx-8 text-sm font-bold text-slate-950 tracking-wide font-['Outfit']">
            ADMISSIONS OPEN FOR 2025-26 BATCHES &mdash; LIMITED SEATS AVAILABLE
          </span>
          <span className="mx-8 text-sm font-bold text-slate-950 tracking-wide">
            <Star size={14} className="inline -mt-0.5 mr-1" /> 95% PASS RATE &mdash; 50+ TOPPERS EVERY YEAR
          </span>
          <span className="mx-8 text-sm font-bold text-slate-950 tracking-wide">
            BATCH FILLING FAST &mdash; ONLY FEW SEATS LEFT
          </span>
          <span className="mx-8 text-sm font-bold text-slate-950 tracking-wide">
            <Trophy size={14} className="inline -mt-0.5 mr-1" /> RESULTS THAT SPEAK FOR THEMSELVES
          </span>
        </Marquee>
      </div>

      {/* Hero Section */}
      <section
        data-testid="hero-section"
        className="relative pt-32 pb-20 sm:pt-40 sm:pb-32 overflow-hidden"
        style={{
          backgroundImage: `url(https://static.prod-images.emergentagent.com/jobs/234a42cf-223e-4fa0-9026-56584957a81c/images/a40d485bc800499015bf81542577b4a5839a09943aa2274a7233817bbc45a25a.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-slate-950/60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-3xl"
          >
            <span className="inline-block px-4 py-1.5 bg-yellow-400 text-slate-950 text-xs font-bold uppercase tracking-widest rounded-full mb-6">
              Maharashtra's Trusted Coaching
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-black text-white font-['Outfit'] leading-[1.1] mb-6">
              Your Child Deserves<br />
              <span className="text-yellow-400">The Best Results.</span><br />
              We Deliver Them.
            </h1>
            <p className="text-lg sm:text-xl text-slate-200 font-medium leading-relaxed mb-8 max-w-2xl">
              Stop worrying about your child's future. ICC's AI-powered coaching system has helped 500+ students
              score 90%+ in board exams. Join the batch before seats run out.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-whatsapp-cta"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#25D366] text-white text-base font-bold rounded-full hover:bg-[#1fb855] transition-all duration-200 shadow-lg shadow-green-500/20"
              >
                <MessageCircle size={20} />
                Enquire on WhatsApp
              </a>
              <a
                href="#courses"
                data-testid="hero-view-courses"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur text-white text-base font-bold rounded-full border border-white/20 hover:bg-white/20 transition-all duration-200"
              >
                View Courses
                <ArrowRight size={18} />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Results Stats */}
      <section data-testid="results-section" className="py-16 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {results.map((item, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="text-center"
              >
                <div className="text-4xl sm:text-5xl font-black text-white font-['Outfit'] tracking-tight">
                  {item.metric}
                </div>
                <div className="mt-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                  {item.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pain → Solution Section */}
      <section data-testid="pain-solution-section" className="py-20 sm:py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-bold text-slate-950 font-['Outfit']">
              Struggling with Your Child's Studies?
            </h2>
            <p className="mt-4 text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              We understand the pressure. That's exactly why ICC exists &mdash; to turn struggling students into toppers.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {/* Pain */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0} variants={fadeUp}
              className="bg-white p-8 border border-slate-200 rounded-lg"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-700 text-xs font-bold uppercase tracking-wider rounded-full mb-6">
                <X size={14} /> The Problem
              </div>
              <ul className="space-y-4">
                {[
                  "Low marks despite hours of studying",
                  "Lack of proper guidance and study material",
                  "No structured test practice",
                  "Doubts remain uncleared for days",
                  "Expensive coaching with no results"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700">
                    <span className="mt-1 w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">!</span>
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Solution */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}
              className="bg-blue-700 p-8 rounded-lg text-white"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-full mb-6">
                <CheckCircle2 size={14} /> The ICC Solution
              </div>
              <ul className="space-y-4">
                {[
                  "AI-powered personalized study plans",
                  "Expert teachers with proven track record",
                  "Regular test papers aligned to board pattern",
                  "24/7 AI assistant for instant doubt clearing",
                  "Affordable fees with guaranteed results"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 text-yellow-400 flex-shrink-0" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI-Powered Tools */}
      <section data-testid="features-section" className="py-20 sm:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest rounded-full mb-4">
              AI-Powered Learning
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-bold text-slate-950 font-['Outfit']">
              Tools That Give Your Child an Edge
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Brain,
                title: "AI Study Assistant",
                desc: "Get instant answers to any doubt, 24/7. Like having a personal tutor always available.",
                link: "/ai-assistant",
                color: "bg-violet-50 text-violet-700",
                iconBg: "bg-violet-100"
              },
              {
                icon: BookOpen,
                title: "Smart Notes Generator",
                desc: "AI-generated exam-focused notes with memory tricks. Every topic covered, zero fluff.",
                link: "/notes",
                color: "bg-emerald-50 text-emerald-700",
                iconBg: "bg-emerald-100"
              },
              {
                icon: FileText,
                title: "Test Paper Generator",
                desc: "Practice with unlimited test papers matching Maharashtra Board pattern. Full answer keys included.",
                link: "/test-papers",
                color: "bg-amber-50 text-amber-700",
                iconBg: "bg-amber-100"
              }
            ].map((tool, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                <Link
                  to={tool.link}
                  data-testid={`feature-card-${i}`}
                  className="block p-8 bg-white border border-slate-200 rounded-lg hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group h-full"
                >
                  <div className={`w-12 h-12 rounded-lg ${tool.iconBg} flex items-center justify-center mb-5`}>
                    <tool.icon size={24} className={tool.color.split(" ")[1]} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 font-['Outfit'] mb-3">{tool.title}</h3>
                  <p className="text-slate-600 leading-relaxed mb-4">{tool.desc}</p>
                  <span className="inline-flex items-center gap-1 text-blue-700 font-semibold text-sm group-hover:gap-2 transition-all duration-200">
                    Try Now <ChevronRight size={16} />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="courses" data-testid="courses-section" className="py-20 sm:py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-bold text-slate-950 font-['Outfit']">
              Our Courses
            </h2>
            <p className="mt-4 text-base text-slate-600 max-w-2xl mx-auto">
              Structured batches designed for maximum results. Every seat counts.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {courses.map((course, i) => (
              <motion.div
                key={course.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">{course.batch}</span>
                    {course.seats_left <= 5 && (
                      <span className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full">
                        {course.seats_left} seats left!
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-950 font-['Outfit'] mb-2">{course.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {course.subjects.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="text-2xl font-black text-slate-950 font-['Outfit'] mb-4">
                    {course.price}
                  </div>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi! I'm interested in ${course.name} batch at ICC.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`course-enquire-${course.id}`}
                    className="block w-full py-3 bg-[#25D366] text-white text-sm font-bold rounded-lg text-center hover:bg-[#1fb855] transition-colors duration-200"
                  >
                    Enquire Now
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section data-testid="testimonials-section" className="py-20 sm:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-bold text-slate-950 font-['Outfit']">
              Real Students. Real Results.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-slate-50 border border-slate-200 p-8 rounded-lg"
                data-testid={`testimonial-card-${i}`}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1,2,3,4,5].map(s => <Star key={s} size={16} className="text-yellow-500 fill-yellow-500" />)}
                </div>
                <p className="text-slate-700 leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonialImages[i] || testimonialImages[0]}
                    alt={t.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-bold text-slate-950">{t.name}</div>
                    <div className="text-sm text-blue-700 font-semibold">{t.score} in {t.exam}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + Contact Form */}
      <section data-testid="contact-section" className="py-20 sm:py-32 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl tracking-tight font-bold text-white font-['Outfit'] mb-6">
                Don't Let Your Child Fall Behind.
              </h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-8">
                Every day without the right coaching is a day wasted. Seats are filling fast for the 2025-26 batch.
                Take the first step now.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="cta-whatsapp-btn"
                className="inline-flex items-center gap-3 px-8 py-4 bg-[#25D366] text-white text-lg font-bold rounded-full hover:bg-[#1fb855] transition-all duration-200 shadow-lg shadow-green-500/20"
              >
                <MessageCircle size={24} />
                Message Us on WhatsApp
              </a>
              <p className="mt-4 text-slate-500 text-sm">Or call directly: <a href="tel:+919860450933" className="text-yellow-400 font-semibold hover:underline">+91 98604 50933</a></p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}>
              <form onSubmit={handleSubmit} data-testid="inquiry-form" className="bg-white p-8 rounded-lg">
                <h3 className="text-xl font-bold text-slate-950 font-['Outfit'] mb-6">Get a Free Callback</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name</label>
                    <input
                      type="text"
                      data-testid="inquiry-name-input"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      data-testid="inquiry-phone-input"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent"
                      placeholder="+91 99999 99999"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Message (optional)</label>
                    <textarea
                      data-testid="inquiry-message-input"
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent resize-none"
                      placeholder="Which course are you interested in?"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="inquiry-submit-btn"
                    className="w-full py-3.5 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? "Submitting..." : <><Send size={18} /> Submit Inquiry</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer data-testid="footer" className="bg-slate-950 border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src={LOGO_URL} alt="ICC Logo" className="h-10 w-auto object-contain" />
                <span className="text-white font-bold font-['Outfit']">Indian Coaching Classes</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Building futures through expert coaching and AI-powered learning tools.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Quick Links</h4>
              <div className="space-y-2">
                <Link to="/ai-assistant" className="block text-slate-400 hover:text-white text-sm transition-colors">AI Assistant</Link>
                <Link to="/notes" className="block text-slate-400 hover:text-white text-sm transition-colors">Notes Generator</Link>
                <Link to="/test-papers" className="block text-slate-400 hover:text-white text-sm transition-colors">Test Papers</Link>
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contact</h4>
              <p className="text-slate-400 text-sm mb-2">Phone: +91 98604 50933</p>
              <p className="text-slate-400 text-sm">Email: info@icccoaching.com</p>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-800 text-center text-slate-500 text-xs">
            &copy; {new Date().getFullYear()} Indian Coaching Classes. All rights reserved.
          </div>
        </div>
      </footer>

      <WhatsAppFloat />
    </div>
  );
}

function X({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
