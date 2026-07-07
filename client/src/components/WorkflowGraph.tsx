import React, { useCallback, useMemo } from "react";
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MiniMap,
} from "reactflow";
import "reactflow/dist/style.css";
import { Workflow, WorkflowStep } from "@/types/workflow";

interface WorkflowGraphProps {
  workflow: Workflow;
  steps: WorkflowStep[];
}

export function WorkflowGraph({ workflow, steps }: WorkflowGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // Add start node
    nodes.push({
      id: "start",
      data: { label: "Inicio" },
      position: { x: 0, y: 0 },
      style: {
        background: "#0d9488",
        color: "#fff",
        border: "2px solid #0d9488",
        borderRadius: "8px",
        padding: "10px 20px",
        fontWeight: "bold",
      },
    });

    // Add step nodes
    steps.forEach((step, index) => {
      const yOffset = index * 120;
      nodes.push({
        id: `step-${step.id}`,
        data: { label: step.title },
        position: { x: 0, y: 100 + yOffset },
        style: {
          background: "rgba(255, 255, 255, 0.1)",
          color: "#fff",
          border: "2px solid rgba(13, 148, 136, 0.5)",
          borderRadius: "8px",
          padding: "10px 20px",
          fontWeight: "600",
          backdropFilter: "blur(10px)",
        },
      });

      // Connect previous node to current step
      const fromId = index === 0 ? "start" : `step-${steps[index - 1].id}`;
      edges.push({
        id: `edge-${fromId}-${step.id}`,
        source: fromId,
        target: `step-${step.id}`,
        animated: true,
        style: { stroke: "#0d9488", strokeWidth: 2 },
      });
    });

    // Add end node
    if (steps.length > 0) {
      nodes.push({
        id: "end",
        data: { label: "Completado" },
        position: { x: 0, y: 100 + steps.length * 120 },
        style: {
          background: "#10b981",
          color: "#fff",
          border: "2px solid #10b981",
          borderRadius: "8px",
          padding: "10px 20px",
          fontWeight: "bold",
        },
      });

      edges.push({
        id: `edge-${steps[steps.length - 1].id}-end`,
        source: `step-${steps[steps.length - 1].id}`,
        target: "end",
        animated: true,
        style: { stroke: "#10b981", strokeWidth: 2 },
      });
    }

    return { nodes, edges };
  }, [steps]);

  const [nodes] = useNodesState(initialNodes);
  const [edges] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full rounded-lg overflow-hidden border border-white/10">
      <ReactFlow nodes={nodes} edges={edges}>
        <Background color="#0d9488" gap={16} size={1} style={{ opacity: 0.1 }} />
        <Controls style={{ background: "rgba(255, 255, 255, 0.1)" }} />
        <MiniMap
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        />
      </ReactFlow>
    </div>
  );
}
