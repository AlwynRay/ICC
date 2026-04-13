import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "@/pages/LandingPage";
import AIAssistant from "@/pages/AIAssistant";
import NotesGenerator from "@/pages/NotesGenerator";
import TestPaperGenerator from "@/pages/TestPaperGenerator";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/notes" element={<NotesGenerator />} />
          <Route path="/test-papers" element={<TestPaperGenerator />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
