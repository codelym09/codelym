import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, Zap, Shield, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { startLogin } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-8">
      <div className="text-center space-y-8 max-w-2xl">
        <div>
          <h1 className="text-6xl font-bold text-white mb-4">Codelym Nexus</h1>
          <p className="text-2xl text-white/60 mb-8">
            Plataforma inteligente de destilación y supervisión de flujos de trabajo
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-white/80 text-lg">
            Transforma logs del sistema en flujos de trabajo automatizados mediante IA
          </p>
          <Button
            onClick={() => startLogin()}
            className="bg-teal-500 hover:bg-teal-600 text-white px-8 py-3 text-lg"
          >
            Iniciar Sesión con Google
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-8 mt-16 pt-16 border-t border-white/10">
          <div>
            <Zap className="w-8 h-8 text-teal-400 mx-auto mb-2" />
            <h3 className="text-white font-bold mb-2">Destilación IA</h3>
            <p className="text-white/60 text-sm">
              Análisis automático de logs con LLM
            </p>
          </div>
          <div>
            <Shield className="w-8 h-8 text-teal-400 mx-auto mb-2" />
            <h3 className="text-white font-bold mb-2">HITL</h3>
            <p className="text-white/60 text-sm">
              Revisión humana antes de ejecutar
            </p>
          </div>
          <div>
            <TrendingUp className="w-8 h-8 text-teal-400 mx-auto mb-2" />
            <h3 className="text-white font-bold mb-2">Expansión Continua</h3>
            <p className="text-white/60 text-sm">
              Aprendizaje automático de nuevas acciones
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
