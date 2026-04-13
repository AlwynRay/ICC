import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Loader2, Download, Copy, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import axios from "axios";
import Navbar from "@/components/Navbar";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SUBJECTS = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Social Science", "History", "Geography"];
const GRADES = ["8th", "9th", "10th", "11th", "12th"];
const BOARDS = ["Maharashtra Board", "CBSE", "ICSE"];

export default function NotesGenerator() {
  const [form, setForm] = useState({ subject: "", chapter: "", grade: "10th", board: "Maharashtra Board" });
  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateNotes = async () => {
    if (!form.subject || !form.chapter) {
      toast.error("Please select subject and enter chapter name");
      return;
    }
    setLoading(true);
    setNotes(null);
    try {
      const res = await axios.post(`${API}/notes/generate`, form);
      setNotes(res.data.notes);
    } catch (err) {
      toast.error("Failed to generate notes. Please try again.");
    }
    setLoading(false);
  };

  const copyNotes = () => {
    if (notes) {
      navigator.clipboard.writeText(notes);
      setCopied(true);
      toast.success("Notes copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="notes-generator-page">
      <Navbar />
      <div className="pt-20 pb-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <Link to="/" data-testid="back-home-btn" className="p-2 hover:bg-white rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-slate-600" />
            </Link>
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <BookOpen size={22} className="text-emerald-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-950 font-['Outfit']">Notes Generator</h1>
              <p className="text-sm text-slate-500">AI-powered exam-focused study notes</p>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6" data-testid="notes-form">
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Subject</label>
                <Select value={form.subject} onValueChange={(v) => setForm({...form, subject: v})}>
                  <SelectTrigger data-testid="notes-subject-select" className="w-full">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Chapter</label>
                <input
                  type="text"
                  data-testid="notes-chapter-input"
                  value={form.chapter}
                  onChange={(e) => setForm({...form, chapter: e.target.value})}
                  placeholder="e.g., Quadratic Equations"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Grade</label>
                <Select value={form.grade} onValueChange={(v) => setForm({...form, grade: v})}>
                  <SelectTrigger data-testid="notes-grade-select" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Board</label>
                <Select value={form.board} onValueChange={(v) => setForm({...form, board: v})}>
                  <SelectTrigger data-testid="notes-board-select" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <button
              onClick={generateNotes}
              disabled={loading}
              data-testid="generate-notes-btn"
              className="w-full sm:w-auto px-8 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Generating...</> : <><BookOpen size={18} /> Generate Notes</>}
            </button>
          </div>

          {/* Output */}
          {notes && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" data-testid="notes-output">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
                <h2 className="font-bold text-slate-950 font-['Outfit']">
                  {form.subject} — {form.chapter}
                </h2>
                <button
                  onClick={copyNotes}
                  data-testid="copy-notes-btn"
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  {copied ? <CheckCircle2 size={16} className="text-green-600" /> : <Copy size={16} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <div className="p-6 markdown-content whitespace-pre-wrap text-sm text-slate-800 leading-relaxed">
                {notes}
              </div>
            </div>
          )}
        </div>
      </div>
      <WhatsAppFloat />
    </div>
  );
}
