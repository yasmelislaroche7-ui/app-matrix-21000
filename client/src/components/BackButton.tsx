import { ChevronLeft } from "lucide-react";
import { useLocation } from "wouter";

export function BackButton() {
  const [, navigate] = useLocation();

  return (
    <button
      onClick={() => navigate("/")}
      className="fixed top-4 left-4 z-50 flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-110 font-bold text-lg"
      data-testid="button-back-main"
      title="Volver a Inicio"
    >
      <ChevronLeft className="w-7 h-7" />
    </button>
  );
}
