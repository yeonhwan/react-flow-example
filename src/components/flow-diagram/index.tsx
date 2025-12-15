import { useCallback, useState } from "react";
import {
  ReactFlow,
  type Node,
  type Edge,
  addEdge,
  type Connection,
  type OnNodesChange,
  type OnEdgesChange,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
  Panel,
  useReactFlow,
} from "@xyflow/react";
import { resolveCollisions, getViewportCenterPosition } from "./utils/collision";

interface FlowDiagramProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
}

export const FlowDiagram = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  setNodes,
  setEdges,
}: FlowDiagramProps) => {
  const { screenToFlowPosition } = useReactFlow();
  const [nodeId, setNodeId] = useState(5);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");

  // Connect nodes
  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, type: "smoothstep" }, eds));
    },
    [setEdges],
  );

  // Add new node at viewport center
  const addNode = useCallback(() => {
    setNodes((currentNodes) => {
      // Get viewport center in flow coordinates
      const viewportCenter = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });

      const position = getViewportCenterPosition(viewportCenter, 150, 40);

      const newNode: Node = {
        id: `${nodeId}`,
        type: "default",
        data: { label: `Node ${nodeId}` },
        position,
        width: 150,
        height: 40,
      };

      const updatedNodes = [...currentNodes, newNode];

      // Auto-resolve collisions
      return resolveCollisions(updatedNodes, {
        maxIterations: 50,
        overlapThreshold: 0.5,
        margin: 10,
      });
    });
    setNodeId((id) => id + 1);
  }, [nodeId, setNodes, screenToFlowPosition]);

  // Add new group at viewport center
  const addGroup = useCallback(() => {
    setNodes((currentNodes) => {
      const groupWidth = 400;
      const groupHeight = 300;

      // Get viewport center in flow coordinates
      const viewportCenter = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });

      const position = getViewportCenterPosition(viewportCenter, groupWidth, groupHeight);

      const newGroup: Node = {
        id: `group-${nodeId}`,
        type: "group",
        data: { label: `Group ${nodeId}` },
        position,
        width: groupWidth,
        height: groupHeight,
        style: {
          width: groupWidth,
          height: groupHeight,
          backgroundColor: "rgba(240, 240, 240, 0.5)",
        },
      };

      // Don't auto-resolve collisions for groups
      return [...currentNodes, newGroup];
    });
    setNodeId((id) => id + 1);
  }, [nodeId, setNodes, screenToFlowPosition]);

  // Delete selected node or edge
  const deleteSelected = useCallback(() => {
    if (selectedNodeId) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNodeId));
      setEdges((eds) =>
        eds.filter(
          (edge) =>
            edge.source !== selectedNodeId && edge.target !== selectedNodeId,
        ),
      );
      setSelectedNodeId(null);
    }
  }, [selectedNodeId, setNodes, setEdges]);

  // Handle node click
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  // Handle node double click for editing
  const onNodeDoubleClick = useCallback((_: React.MouseEvent, node: Node) => {
    setEditingNodeId(node.id);
    setEditLabel(node.data.label as string);
  }, []);

  // Update node label
  const updateNodeLabel = useCallback(() => {
    if (editingNodeId) {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === editingNodeId
            ? { ...node, data: { ...node.data, label: editLabel } }
            : node,
        ),
      );
      setEditingNodeId(null);
      setEditLabel("");
    }
  }, [editingNodeId, editLabel, setNodes]);

  // Handle pane click to deselect
  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  // Resolve node collisions
  const handleResolveCollisions = useCallback(() => {
    setNodes((currentNodes) => {
      const resolvedNodes = resolveCollisions(currentNodes, {
        maxIterations: 50,
        overlapThreshold: 0.5,
        margin: 10,
      });
      return resolvedNodes;
    });
  }, [setNodes]);

  // Auto-resolve collisions after drag ends
  const onNodeDragStop = useCallback(() => {
    setNodes((currentNodes) => {
      const resolvedNodes = resolveCollisions(currentNodes, {
        maxIterations: 50,
        overlapThreshold: 0.5,
        margin: 10,
      });
      return resolvedNodes;
    });
  }, [setNodes]);

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={onPaneClick}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} />
        <Controls />
        <MiniMap />

        <Panel position="top-left" className="space-x-2">
          <button
            onClick={addNode}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
          >
            Add Node
          </button>
          <button
            onClick={addGroup}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition"
          >
            Add Group
          </button>
          <button
            onClick={deleteSelected}
            disabled={!selectedNodeId}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Delete Selected
          </button>
          <button
            onClick={handleResolveCollisions}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition"
          >
            Fix Overlaps
          </button>
        </Panel>

        <Panel position="top-right" className="bg-white p-4 rounded shadow-lg">
          <div className="text-sm space-y-2">
            <h3 className="font-bold text-lg mb-2">Instructions</h3>
            <ul className="space-y-1">
              <li>• New nodes auto-positioned smartly</li>
              <li>• Collisions auto-resolved on drag end</li>
              <li>• Click node to select</li>
              <li>• Double-click node to edit label</li>
              <li>• Drag from handle to create edge</li>
              <li>• Drag nodes into groups</li>
            </ul>
          </div>
        </Panel>
      </ReactFlow>

      {editingNodeId && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-xl z-50">
          <h3 className="text-lg font-bold mb-4">Edit Node Label</h3>
          <input
            type="text"
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && updateNodeLabel()}
            className="border border-gray-300 rounded px-3 py-2 w-64 mb-4"
            autoFocus
          />
          <div className="flex space-x-2">
            <button
              onClick={updateNodeLabel}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              Save
            </button>
            <button
              onClick={() => {
                setEditingNodeId(null);
                setEditLabel("");
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
