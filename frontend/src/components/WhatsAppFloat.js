import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "919860450933";
const WHATSAPP_MSG = encodeURIComponent("Hi! I'm interested in ICC Coaching Classes. Please share details.");

export default function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-float-btn"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg whatsapp-pulse hover:scale-110 transition-transform duration-200"
    >
      <MessageCircle size={26} className="text-white" />
    </a>
  );
}
