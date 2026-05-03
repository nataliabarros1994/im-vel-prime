import { MessageCircle } from "lucide-react";
import { company } from "../lib/api";

export default function WhatsAppButton() {
  const url = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(
    "Olá! Vim pelo site da ImóvelPrime e gostaria de mais informações."
  )}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#128C7E]"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
