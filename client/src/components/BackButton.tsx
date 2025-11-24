import { X } from "lucide-react";
import { useLocation } from "wouter";

export function BackButton() {
  const [, navigate] = useLocation();

  return (
    <button
      onClick={() => navigate("/")}
      className="absolute top-4 left-4 z-40 flex items-center justify-center w-8 h-8 text-red-600 hover:text-red-700 transition-colors duration-200"
      data-testid="button-back-main"
      title="Cerrar"
    >
      <X className="w-6 h-6" />
    </button>
  );
}
