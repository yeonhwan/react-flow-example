import type { Node } from "@xyflow/react";

// Base sizes for different node types
export const NODE_BASE_SIZES = {
  default: {
    width: 150,
    height: 40,
  },
  group: {
    width: 400,
    height: 300,
  },
} as const;

export type NodeType = keyof typeof NODE_BASE_SIZES;

/**
 * Create a regular node with base size applied
 */
export function createNode(
  id: string,
  label: string,
  position: { x: number; y: number },
): Node {
  const { width, height } = NODE_BASE_SIZES.default;

  return {
    id,
    type: "default",
    data: { label },
    position,
    width,
    height,
  };
}

/**
 * Create a group node with base size applied
 */
export function createGroupNode(
  id: string,
  label: string,
  position: { x: number; y: number },
): Node {
  const { width, height } = NODE_BASE_SIZES.group;

  return {
    id,
    type: "group",
    data: { label },
    position,
    width,
    height,
    style: {
      width,
      height,
      backgroundColor: "rgba(240, 240, 240, 0.5)",
    },
  };
}

/**
 * Get base size for a node type
 */
export function getNodeBaseSize(
  type: NodeType = "default",
): { width: number; height: number } {
  return NODE_BASE_SIZES[type];
}
