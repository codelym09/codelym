import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Zap } from "lucide-react";
import { useState } from "react";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  const { data: workflows, isLoading } = trpc.workflows.list.useQuery(undefined, {
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-hidden">
      {/* Header Section */}
      <div className="relative px-8 py-16 flex flex-col justify-between min-h-screen">
        {/* Top Right - Subtitles */}
        <div className="absolute top-8 right-8 text-right">
          <p className="text-sm text-white/60 font-light">Bienvenido,</p>
          <h2 className="text-2xl font-bold text-white">{user?.name || "Usuario"}</h2>
        </div>

        {/* Main Content - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center gap-8">
          {/* Workflows Grid */}
          <div className="w-full max-w-6xl">
            <div className="flex items-center justify-between mb-12">
              <h3 className="text-3xl font-bold text-white">Flujos de Trabajo</h3>
              <Button
                onClick={() => setShowUploadModal(true)}
                className="bg-teal-500 hover:bg-teal-600 text-white gap-2"
              >
                <Plus className="w-4 h-4" />
                Nuevo Flujo
              </Button>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin w-8 h-8 text-white" />
              </div>
            ) : workflows && workflows.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {workflows.map((workflow) => (
                  <Card
                    key={workflow.id}
                    className="glass-card hover:shadow-lg transition-all cursor-pointer p-6 space-y-4"
                    onClick={() => setLocation(`/workflows/${workflow.id}`)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-white truncate">
                          {workflow.name}
                        </h4>
                        <p className="text-sm text-white/60 mt-1">
                          {workflow.description || "Sin descripción"}
                        </p>
                      </div>
                      <Zap className="w-5 h-5 text-teal-400 flex-shrink-0" />
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          workflow.status === "pendiente"
                            ? "bg-yellow-500/20 text-yellow-200"
                            : workflow.status === "aprobado"
                            ? "bg-blue-500/20 text-blue-200"
                            : workflow.status === "ejecutando"
                            ? "bg-purple-500/20 text-purple-200"
                            : workflow.status === "completado"
                            ? "bg-green-500/20 text-green-200"
                            : "bg-red-500/20 text-red-200"
                        }`}
                      >
                        {workflow.status.charAt(0).toUpperCase() + workflow.status.slice(1)}
                      </span>
                      <span className="text-xs text-white/40">
                        {new Date(workflow.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="glass-card p-12 text-center">
                <p className="text-white/60 mb-6">No hay flujos de trabajo aún</p>
                <Button
                  onClick={() => setShowUploadModal(true)}
                  className="bg-teal-500 hover:bg-teal-600 text-white"
                >
                  Crear el primero
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Left - Title */}
        <div className="absolute bottom-8 left-8">
          <h1 className="text-6xl font-bold text-white leading-tight">
            Codelym<br />Nexus
          </h1>
          <p className="text-sm text-white/50 mt-4 max-w-xs">
            Plataforma inteligente de destilación y supervisión de flujos de trabajo
          </p>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <LogUploadModal onClose={() => setShowUploadModal(false)} />
      )}
    </div>
  );
}

function LogUploadModal({ onClose }: { onClose: () => void }) {
  const [content, setContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const uploadMutation = trpc.logs.uploadPaste.useMutation();

  const handleUpload = async () => {
    if (!content.trim()) return;
    setIsLoading(true);
    try {
      await uploadMutation.mutateAsync({
        content,
        fileName: fileName || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Error uploading logs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="glass-card w-full max-w-2xl mx-4 p-8 space-y-6">
        <div>
          <h3 className="text-2xl font-bold text-white">Subir Logs</h3>
          <p className="text-white/60 mt-2">
            Pega el contenido de tus logs para que el sistema los analice
          </p>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Nombre del archivo (opcional)"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-teal-400"
          />
          <textarea
            placeholder="Pega el contenido de los logs aquí..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-teal-400 font-mono text-sm"
          />
        </div>

        <div className="flex gap-4 justify-end">
          <Button
            onClick={onClose}
            variant="outline"
            className="text-white border-white/20 hover:bg-white/10"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!content.trim() || isLoading}
            className="bg-teal-500 hover:bg-teal-600 text-white"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              "Analizar Logs"
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
