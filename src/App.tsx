import "./App.css";
import "@xyflow/react/dist/style.css";
import { FlowDiagram } from "./components/flow-diagram";
import {
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from "@xyflow/react";

// Initial dummy data
const initialNodes: Node[] = [
  {
    id: "1",
    type: "default",
    data: { label: "Node 1" },
    position: { x: 100, y: 100 },
  },
  {
    id: "2",
    type: "default",
    data: { label: "Node 2" },
    position: { x: 300, y: 100 },
  },
  {
    id: "group-1",
    type: "group",
    data: { label: "Group A" },
    position: { x: 50, y: 250 },
    style: {
      width: 400,
      height: 300,
      backgroundColor: "rgba(240, 240, 240, 0.5)",
    },
  },
  {
    id: "3",
    type: "default",
    data: { label: "Node 3 (in group)" },
    position: { x: 50, y: 50 },
    parentId: "group-1",
    extent: "parent",
  },
  {
    id: "4",
    type: "default",
    data: { label: "Node 4 (in group)" },
    position: { x: 200, y: 150 },
    parentId: "group-1",
    extent: "parent",
  },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2", type: "smoothstep" },
  { id: "e3-4", source: "3", target: "4", type: "smoothstep" },
];

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <ReactFlowProvider>
      <main className="flex w-full h-dvh">
        <FlowDiagram
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          setNodes={setNodes}
          setEdges={setEdges}
        />
      </main>
    </ReactFlowProvider>
  );
}

export default App;
