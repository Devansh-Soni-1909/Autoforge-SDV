import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import { useAppContext } from "../context/AppContext";

// Custom Node
function ServiceNode({ data }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative"
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${data.color}20, ${data.color}10)`
          : "rgba(4, 15, 26, 0.9)",
        border: `1px solid ${hovered ? data.color : data.color + "40"}`,
        borderRadius: "12px",
        padding: "12px 16px",
        minWidth: "180px",
        backdropFilter: "blur(12px)",
        boxShadow: hovered
          ? `0 0 20px ${data.color}30`
          : `0 0 10px ${data.color}10`,
        transition: "all 0.3s ease",
        cursor: "pointer",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: data.color, border: "none", width: 8, height: 8 }}
      />
      <div className="flex items-center gap-2 mb-1">
        <span style={{ fontSize: "16px" }}>{data.icon}</span>
        <div
          className="w-2 h-2 rounded-full"
          style={{
            background: data.status === "active" ? "#10b981" : "#64748b",
            boxShadow: data.status === "active" ? "0 0 6px #10b981" : "none",
          }}
        />
      </div>
      <div
        style={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: "11px",
          color: data.color,
          fontWeight: 600,
          marginBottom: "2px",
        }}
      >
        {data.label.replace("Service", "")}
      </div>
      <div
        style={{
          fontFamily: "Exo 2, sans-serif",
          fontSize: "9px",
          color: "#64748b",
          lineHeight: 1.3,
        }}
      >
        {data.label.includes("Service") ? "Service" : ""}
      </div>
      {hovered && (
        <div
          style={{
            position: "absolute",
            bottom: "-80px",
            left: "0",
            right: "0",
            background: "rgba(4, 15, 26, 0.95)",
            border: `1px solid ${data.color}40`,
            borderRadius: "8px",
            padding: "8px",
            fontSize: "10px",
            fontFamily: "JetBrains Mono, monospace",
            color: "#94a3b8",
            zIndex: 1000,
            lineHeight: 1.4,
          }}
        >
          {data.description?.slice(0, 100)}...
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: data.color, border: "none", width: 8, height: 8 }}
      />
    </div>
  );
}

const nodeTypes = { serviceNode: ServiceNode };

const DEFAULT_GRAPH = {
  nodes: [
    {
      id: "BatteryMonitoringService",
      type: "serviceNode",
      position: { x: 80, y: 200 },
      data: {
        label: "BatteryMonitoringService",
        color: "#06b6d4",
        icon: "🔋",
        status: "active",
        description:
          "Monitors battery temperature, voltage, and SOC at 10Hz. Implements ISO 26262 ASIL-D safety functions.",
      },
    },
    {
      id: "DiagnosticsService",
      type: "serviceNode",
      position: { x: 350, y: 80 },
      data: {
        label: "DiagnosticsService",
        color: "#8b5cf6",
        icon: "🔬",
        status: "active",
        description:
          "OBD-II compliant diagnostics aggregator. Collects fault codes and health metrics from all ECUs.",
      },
    },
    {
      id: "AlertService",
      type: "serviceNode",
      position: { x: 350, y: 320 },
      data: {
        label: "AlertService",
        color: "#f59e0b",
        icon: "🚨",
        status: "active",
        description:
          "Priority-based alert dispatcher. Routes CRITICAL/WARNING/INFO alerts to HMI, CAN bus, and cloud.",
      },
    },
    {
      id: "OTAService",
      type: "serviceNode",
      position: { x: 620, y: 200 },
      data: {
        label: "OTAService",
        color: "#10b981",
        icon: "📡",
        status: "active",
        description:
          "Secure OTA update manager. Handles delta patches with rollback capability per UN R156.",
      },
    },
    {
      id: "VehicleBus",
      type: "serviceNode",
      position: { x: 350, y: 200 },
      data: {
        label: "CAN Vehicle Bus",
        color: "#64748b",
        icon: "🚌",
        status: "active",
        description:
          "ISO 11898 CAN bus backbone for inter-service communication at 500kbps.",
      },
    },
  ],
  edges: [
    {
      id: "e1",
      source: "BatteryMonitoringService",
      target: "DiagnosticsService",
      animated: true,
      style: { stroke: "#06b6d4", strokeWidth: 2 },
    },
    {
      id: "e2",
      source: "BatteryMonitoringService",
      target: "AlertService",
      animated: true,
      style: { stroke: "#06b6d4", strokeWidth: 2 },
    },
    {
      id: "e3",
      source: "DiagnosticsService",
      target: "OTAService",
      animated: false,
      style: { stroke: "#8b5cf6", strokeWidth: 1.5 },
    },
    {
      id: "e4",
      source: "AlertService",
      target: "OTAService",
      animated: false,
      style: { stroke: "#f59e0b", strokeWidth: 1.5 },
    },
    {
      id: "e5",
      source: "BatteryMonitoringService",
      target: "VehicleBus",
      animated: true,
      style: { stroke: "#334155", strokeWidth: 1, strokeDasharray: "5,5" },
    },
    {
      id: "e6",
      source: "DiagnosticsService",
      target: "VehicleBus",
      animated: false,
      style: { stroke: "#334155", strokeWidth: 1, strokeDasharray: "5,5" },
    },
    {
      id: "e7",
      source: "AlertService",
      target: "VehicleBus",
      animated: false,
      style: { stroke: "#334155", strokeWidth: 1, strokeDasharray: "5,5" },
    },
    {
      id: "e8",
      source: "OTAService",
      target: "VehicleBus",
      animated: false,
      style: { stroke: "#334155", strokeWidth: 1, strokeDasharray: "5,5" },
    },
  ],
};

export default function ArchitectureView() {
  const { generationResult } = useAppContext();
  const [nodes, setNodes, onNodesChange] = useNodesState(DEFAULT_GRAPH.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(DEFAULT_GRAPH.edges);
  const [selectedNode, setSelectedNode] = useState(null);

  // Load graph from generation context or localStorage
  useEffect(() => {
    // Prefer live context data from Requirement Studio
    const graph = generationResult?.graph;
    if (graph?.nodes?.length) {
      setNodes(graph.nodes);
      setEdges(graph.edges);
      return;
    }
    // Fallback: try localStorage
    const stored = localStorage.getItem("autoforge_graph");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.nodes?.length) {
          setNodes(parsed.nodes);
          setEdges(parsed.edges);
        }
      } catch {}
    }
  }, [generationResult]);

  const onConnect = useCallback(
    (params) => setEdges((es) => addEdge(params, es)),
    [],
  );
  const onNodeClick = useCallback((_, node) => setSelectedNode(node.data), []);

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="text-xs font-mono text-cyan-500/40 tracking-widest mb-2">
          AUTOFORGE-SDV // SOA ARCHITECTURE
        </div>
        <h1 className="font-display text-3xl font-bold text-white">
          SERVICE <span className="neon-text">ARCHITECTURE</span>
        </h1>
        <p className="text-slate-400 mt-1">
          Interactive Service-Oriented Architecture graph · Click nodes for
          details
        </p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Main Graph */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="xl:col-span-3 glass-card rounded-xl overflow-hidden"
          style={{ height: "600px" }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
          >
            <Background color="#06b6d420" gap={40} />
            <Controls />
            <MiniMap
              nodeColor={(n) => n.data?.color || "#06b6d4"}
              style={{
                background: "rgba(4, 15, 26, 0.9)",
                border: "1px solid rgba(6,182,212,0.2)",
              }}
            />
          </ReactFlow>
        </motion.div>

        {/* Detail Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {/* Node Detail */}
          <div className="glass-card rounded-xl p-4">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◆ NODE DETAIL
            </div>
            {selectedNode ? (
              <motion.div
                key={selectedNode.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{selectedNode.icon}</span>
                  <div>
                    <div
                      className="font-mono text-xs font-bold"
                      style={{ color: selectedNode.color }}
                    >
                      {selectedNode.label}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                      <span className="text-xs font-mono text-emerald-400">
                        ACTIVE
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {selectedNode.description}
                </p>
              </motion.div>
            ) : (
              <p className="text-xs font-mono text-slate-500">
                Click a node to inspect
              </p>
            )}
          </div>

          {/* Legend */}
          <div className="glass-card rounded-xl p-4">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◇ LEGEND
            </div>
            <div className="space-y-2 text-xs font-mono">
              {[
                { color: "#06b6d4", label: "Monitoring Service" },
                { color: "#8b5cf6", label: "Diagnostics Service" },
                { color: "#f59e0b", label: "Alert Service" },
                { color: "#10b981", label: "OTA Service" },
                { color: "#64748b", label: "CAN Vehicle Bus" },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded"
                    style={{
                      background: color + "40",
                      border: `1px solid ${color}`,
                    }}
                  ></div>
                  <span className="text-slate-400">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Edge Legend */}
          <div className="glass-card rounded-xl p-4">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◈ DATA FLOW
            </div>
            <div className="space-y-2 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <div className="w-8 h-0.5 bg-cyan-400 shadow-[0_0_4px_#06b6d4]"></div>
                <span>Animated: Live data</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-0.5 bg-slate-600"
                  style={{ borderTop: "1px dashed #475569" }}
                ></div>
                <span>Dashed: CAN bus</span>
              </div>
            </div>
          </div>

          {/* Node Count */}
          <div className="glass-card rounded-xl p-4">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◉ GRAPH STATS
            </div>
            <div className="space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Nodes</span>
                <span className="text-white">{nodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Edges</span>
                <span className="text-white">{edges.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Animated</span>
                <span className="text-cyan-400">
                  {edges.filter((e) => e.animated).length}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
