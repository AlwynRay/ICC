import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, MessageSquare, FileText, Film, Megaphone,
  LogOut, Loader2, Copy, CheckCircle2, Users, Brain, Inbox
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function getAuthHeader() {
  const token = localStorage.getItem("icc_token");
  return { Authorization: `Bearer ${token}` };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ inquiries: 0, ai_chats: 0, content_generated: 0 });
  const [inquiries, setInquiries] = useState([]);
  const [contentForm, setContentForm] = useState({ content_type: "whatsapp", topic: "", tone: "persuasive", target: "students" });
  const [generatedContent, setGeneratedContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contentHistory, setContentHistory] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("icc_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [statsRes, inqRes, histRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: getAuthHeader() }),
        axios.get(`${API}/inquiries`, { headers: getAuthHeader() }),
        axios.get(`${API}/content/history`, { headers: getAuthHeader() })
      ]);
      setStats(statsRes.data);
      setInquiries(inqRes.data);
      setContentHistory(histRes.data.history || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("icc_token");
        navigate("/admin/login");
      }
    }
  };

  const generateContent = async () => {
    if (!contentForm.topic) {
      toast.error("Please enter a topic");
      return;
    }
    setLoading(true);
    setGeneratedContent(null);
    try {
      const res = await axios.post(`${API}/content/generate`, contentForm, { headers: getAuthHeader() });
      setGeneratedContent(res.data.content);
      fetchData();
    } catch (err) {
      toast.error("Failed to generate content. Please try again.");
    }
    setLoading(false);
  };

  const copyContent = () => {
    if (generatedContent) {
      navigator.clipboard.writeText(generatedContent);
      setCopied(true);
      toast.success("Content copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("icc_token");
    localStorage.removeItem("icc_email");
    navigate("/admin/login");
  };

  const contentTypes = [
    { value: "whatsapp", label: "WhatsApp Message", icon: MessageSquare },
    { value: "reel", label: "Reel Script", icon: Film },
    { value: "ad", label: "Ad Copy", icon: Megaphone }
  ];

  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      {/* Sidebar + Header */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-slate-200 z-40 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-xs font-['Outfit']">ICC</span>
            </div>
            <span className="text-slate-950 font-bold font-['Outfit']">Admin Dashboard</span>
          </div>
          <button
            onClick={handleLogout}
            data-testid="admin-logout-btn"
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      <div className="pt-16 px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-8" data-testid="admin-stats">
            {[
              { label: "Inquiries", value: stats.inquiries, icon: Inbox, color: "text-blue-700 bg-blue-50" },
              { label: "AI Chats", value: stats.ai_chats, icon: Brain, color: "text-violet-700 bg-violet-50" },
              { label: "Content Generated", value: stats.content_generated, icon: FileText, color: "text-emerald-700 bg-emerald-50" }
            ].map((stat, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-lg p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <div className="text-2xl font-black text-slate-950 font-['Outfit']">{stat.value}</div>
                    <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue="generator" className="space-y-6">
            <TabsList data-testid="admin-tabs" className="bg-white border border-slate-200 p-1">
              <TabsTrigger value="generator" data-testid="tab-generator" className="data-[state=active]:bg-blue-700 data-[state=active]:text-white">
                Content Generator
              </TabsTrigger>
              <TabsTrigger value="inquiries" data-testid="tab-inquiries" className="data-[state=active]:bg-blue-700 data-[state=active]:text-white">
                Inquiries ({inquiries.length})
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history" className="data-[state=active]:bg-blue-700 data-[state=active]:text-white">
                History
              </TabsTrigger>
            </TabsList>

            {/* Content Generator Tab */}
            <TabsContent value="generator">
              <div className="bg-white border border-slate-200 rounded-lg p-6" data-testid="content-generator">
                <h2 className="text-xl font-bold text-slate-950 font-['Outfit'] mb-6">Generate Marketing Content</h2>
                
                {/* Content type selector */}
                <div className="grid sm:grid-cols-3 gap-3 mb-6">
                  {contentTypes.map(ct => (
                    <button
                      key={ct.value}
                      data-testid={`content-type-${ct.value}`}
                      onClick={() => setContentForm({...contentForm, content_type: ct.value})}
                      className={`p-4 border rounded-lg text-left transition-all ${
                        contentForm.content_type === ct.value
                          ? "border-blue-700 bg-blue-50 text-blue-700"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <ct.icon size={20} className="mb-2" />
                      <div className="text-sm font-semibold">{ct.label}</div>
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Topic</label>
                    <input
                      type="text"
                      data-testid="content-topic-input"
                      value={contentForm.topic}
                      onChange={(e) => setContentForm({...contentForm, topic: e.target.value})}
                      placeholder="e.g., New 10th Batch opening, Result announcement"
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Audience</label>
                    <Select value={contentForm.target} onValueChange={(v) => setContentForm({...contentForm, target: v})}>
                      <SelectTrigger data-testid="content-target-select" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="students">Students</SelectItem>
                        <SelectItem value="parents">Parents</SelectItem>
                        <SelectItem value="both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <button
                  onClick={generateContent}
                  disabled={loading}
                  data-testid="generate-content-btn"
                  className="px-8 py-3 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? <><Loader2 size={18} className="animate-spin" /> Generating...</> : "Generate Content"}
                </button>

                {/* Generated output */}
                {generatedContent && (
                  <div className="mt-6 border border-slate-200 rounded-lg overflow-hidden" data-testid="generated-content-output">
                    <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                      <span className="text-sm font-semibold text-slate-700">Generated Content</span>
                      <button
                        onClick={copyContent}
                        data-testid="copy-content-btn"
                        className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-slate-600 hover:text-blue-700 rounded transition-colors"
                      >
                        {copied ? <CheckCircle2 size={14} className="text-green-600" /> : <Copy size={14} />}
                        {copied ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <div className="p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed markdown-content">
                      {generatedContent}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Inquiries Tab */}
            <TabsContent value="inquiries">
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" data-testid="inquiries-list">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-lg font-bold text-slate-950 font-['Outfit']">Student Inquiries</h2>
                </div>
                {inquiries.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No inquiries yet</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {inquiries.map((inq, i) => (
                      <div key={inq.id || i} className="px-6 py-4 hover:bg-slate-50 transition-colors" data-testid={`inquiry-row-${i}`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-slate-950">{inq.name}</div>
                            <div className="text-sm text-slate-500">{inq.phone}</div>
                          </div>
                          <div className="text-xs text-slate-400">
                            {new Date(inq.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        {inq.message && (
                          <p className="mt-1 text-sm text-slate-600">{inq.message}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" data-testid="content-history">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-lg font-bold text-slate-950 font-['Outfit']">Generated Content History</h2>
                </div>
                {contentHistory.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No content generated yet</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {contentHistory.map((item, i) => (
                      <div key={item.id || i} className="px-6 py-4" data-testid={`history-row-${i}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase">
                            {item.content_type}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-800 mb-1">{item.topic}</div>
                        <div className="text-xs text-slate-500 line-clamp-2">{item.content?.substring(0, 200)}...</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
