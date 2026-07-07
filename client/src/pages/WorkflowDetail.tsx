import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WorkflowGraph } from "@/components/WorkflowGraph";
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock, Play, AlertCircle } from "lucide-react";
import { useState } from "react";

export default function WorkflowDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [showConfirmation, setShowConfirmation] = useState<"approve" | "reject" | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const workflowId = parseInt(id || "0", 10);

  const { data: workflowData, isLoading } = trpc.workflows.getById.useQuery(
    { id: workflowId },
    { enabled: workflowId > 0 }
  );

  const approveMutation = trpc.workflows.approve.useMutation();
  const rejectMutation = trpc.workflows.reject.useMutation();

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await approveMutation.mutateAsync({ id: workflowId });
      setShowConfirmation(null);
      // Refresh data
      window.location.reload();
    } catch (error) {
      console.error("Error approving workflow:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    try {
      await rejectMutation.mutateAsync({ id: workflowId });
      setShowConfirmation(null);
      setLocation("/dashboard");
    } catch (error) {
      console.error("Error rejecting workflow:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-white" />
      </div>
    );
  }

  if (!workflowData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass-card p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Flujo no encontrado</h2>
          <Button
            onClick={() => setLocation("/dashboard")}
            className="mt-4 bg-teal-500 hover:bg-teal-600"
          >
            Volver al Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const { steps, ...workflow } = workflowData;
  const isPending = workflow.status === "pendiente";
  const isApproved = workflow.status === "aprobado";
  const isExecuting = workflow.status === "ejecutando";
  const isCompleted = workflow.status === "completado";
  const isFailed = workflow.status === "fallido";

  const statusIcon = isPending ? (
    <Clock className="w-5 h-5 text-yellow-400" />
  ) : isApproved ? (
    <CheckCircle className="w-5 h-5 text-blue-400" />
  ) : isExecuting ? (
    <Play className="w-5 h-5 text-purple-400 animate-pulse" />
  ) : isCompleted ? (
    <CheckCircle className="w-5 h-5 text-green-400" />
  ) : (
    <XCircle className="w-5 h-5 text-red-400" />
  );

  return (
    <div className="min-h-screen w-full p-8">
      {/* Header */}
      <div className="mb-8">
        <Button
          onClick={() => setLocation("/dashboard")}
          variant="ghost"
          className="text-white/60 hover:text-white mb-4 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">{workflow.name}</h1>
            <p className="text-white/60">{workflow.description}</p>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 glass-card rounded-lg">
            {statusIcon}
            <span className="text-white font-semibold capitalize">
              {workflow.status}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Graph Visualization - 2 columns */}
        <div className="lg:col-span-2">
          <Card className="glass-card p-6 h-96 lg:h-full">
            {steps && steps.length > 0 ? (
              <WorkflowGraph workflow={workflow} steps={steps} />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-white/60">No hay pasos en este flujo</p>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar - Steps & Actions */}
        <div className="space-y-6">
          {/* Steps List */}
          <Card className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Pasos del Flujo</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {steps && steps.length > 0 ? (
                steps.map((step, index) => (
                  <div
                    key={step.id}
                    className="p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white text-sm truncate">
                          {step.title}
                        </h4>
                        <p className="text-xs text-white/50 mt-1">
                          {step.description || step.action}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-white/60 text-sm">Sin pasos</p>
              )}
            </div>
          </Card>

          {/* Metadata */}
          <Card className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Información</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-white/60">Creado</p>
                <p className="text-white font-semibold">
                  {new Date(workflow.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-white/60">Actualizado</p>
                <p className="text-white font-semibold">
                  {new Date(workflow.updatedAt).toLocaleString()}
                </p>
              </div>
              {workflow.approvedAt && (
                <div>
                  <p className="text-white/60">Aprobado</p>
                  <p className="text-white font-semibold">
                    {new Date(workflow.approvedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* HITL Actions */}
          {isPending && (
            <Card className="glass-card p-6 border-yellow-500/30">
              <h3 className="text-lg font-bold text-white mb-4">Revisión Humana</h3>
              <p className="text-sm text-white/60 mb-4">
                Este flujo está pendiente de aprobación. Revisa los pasos y decide si ejecutarlo.
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => setShowConfirmation("approve")}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Aprobar
                </Button>
                <Button
                  onClick={() => setShowConfirmation("reject")}
                  variant="outline"
                  className="w-full text-red-400 border-red-400/30 hover:bg-red-400/10"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Rechazar
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="glass-card w-full max-w-md mx-4 p-8 space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {showConfirmation === "approve"
                  ? "¿Aprobar este flujo?"
                  : "¿Rechazar este flujo?"}
              </h3>
              <p className="text-white/60">
                {showConfirmation === "approve"
                  ? "El flujo será marcado como aprobado y listo para ejecutar."
                  : "El flujo será rechazado y no se ejecutará."}
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => setShowConfirmation(null)}
                disabled={isProcessing}
                variant="outline"
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                Cancelar
              </Button>
              <Button
                onClick={
                  showConfirmation === "approve" ? handleApprove : handleReject
                }
                disabled={isProcessing}
                className={`flex-1 ${
                  showConfirmation === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                } text-white`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  showConfirmation === "approve"
                    ? "Aprobar"
                    : "Rechazar"
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
