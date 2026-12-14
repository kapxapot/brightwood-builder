import { Viewport } from "reactflow";
import type { Story } from "../entities/story";
import type { GraphNode, GraphNodeType, OnChangeHandler, StoryInfoGraphNode, StoryNode } from "../entities/story-node";
import { storyInfoNodeId } from "../lib/constants";
import { v4 as uuid } from "uuid";

type BuilderPosition = {
  x: number;
  y: number;
};

export type BuilderNode = {
  id: string;
  position: BuilderPosition;
  type: GraphNodeType;
  data: GraphNode;
};

export type BuilderEdge = {
  id: string;
  source: string;
  sourceHandle: string | null;
  target: string;
};

export const defaultViewport: Viewport = {
  x: 0,
  y: 0,
  zoom: 1
};

export type StoryGraph = {
  nodes: BuilderNode[];
  edges: BuilderEdge[];
  viewport?: Viewport;
};

export const normalizeSourceHandle = (sourceHandle?: string | number | null) => String(sourceHandle ?? 0);

export const buildEdgeId = (
  source: string,
  target: string | number,
  sourceHandle?: string | number | null
) => `e${source}-${normalizeSourceHandle(sourceHandle)}-${target}`;

export const normalizeEdgeIds = <TEdge extends BuilderEdge>(edges: TEdge[]) => edges.map(edge => ({
  ...edge,
  id: buildEdgeId(edge.source, edge.target, edge.sourceHandle),
  sourceHandle: normalizeSourceHandle(edge.sourceHandle)
}));

export function buildStoryGraphEdges(nodes: BuilderNode[]): BuilderEdge[] {
  const edges: BuilderEdge[] = [];

  for (const node of nodes) {
    const data = node.data;

    switch (data.type) {
      case "storyInfo":
        if (data.startId) {
          addEdge(edges, node.id, data.startId);
        }

        data.data?.redirectTriggers?.forEach((redirectTrigger, index) => {
          if (redirectTrigger.targetId !== undefined) {
            addEdge(edges, node.id, redirectTrigger.targetId, index + 1);
          }
        });

        break;

      case "action":
        for (let index = 0; index < data.actions.length; index++) {
          const action = data.actions[index];

          if (action.id) {
            addEdge(edges, node.id, action.id, index);
          }
        }

        break;

      case "redirect":
        for (let index = 0; index < data.links.length; index++) {
          const link = data.links[index];

          if (link.id) {
            addEdge(edges, node.id, link.id, index);
          }
        }

        break;

      case "skip":
        if (data.nextId) {
          addEdge(edges, node.id, data.nextId);
        }

        break;
    }
  }

  return edges;
}

const positionOrDefault = (dataPosition?: number[]): BuilderPosition => ({
  x: dataPosition ? dataPosition[0] : 0,
  y: dataPosition ? dataPosition[1] : 0
});

export function buildStoryGraph(
  story: Story,
  changeHandler: OnChangeHandler
): StoryGraph {
  const nodes: BuilderNode[] = [];

  const storyKey = uuid();

  // add story info node
  const storyInfoData: StoryInfoGraphNode = {
    id: storyInfoNodeId,
    key: nodeKey(storyKey, storyInfoNodeId),
    uuid: story.id,
    type: "storyInfo",
    title: story.title,
    description: story.description,
    cover: story.cover,
    language: story.language,
    startId: story.startId,
    statusLine: story.statusLine ?? story.prefix,
    data: story.data,
    storyKey,
    position: story.position,
    onChange: changeHandler,
  };

  const storyInfoNode = {
    id: String(storyInfoData.id),
    type: storyInfoData.type,
    dragHandle: '.custom-drag-handle',
    position: positionOrDefault(story.position),
    data: storyInfoData
  };

  nodes.push(storyInfoNode);

  for (const data of story.nodes) {
    const nodeData: StoryNode = {
      ...data,
      key: nodeKey(storyKey, data.id),
      onChange: changeHandler
    };

    delete nodeData.position;

    const node = {
      id: String(nodeData.id),
      type: nodeData.type,
      dragHandle: '.custom-drag-handle',
      position: positionOrDefault(data.position),
      data: nodeData
    };

    nodes.push(node);
  }

  const viewport = story.viewport ?? defaultViewport;
  const edges = buildStoryGraphEdges(nodes);

  return { nodes, edges, viewport };
}

export function buildNewStoryNode(
  languageCode: string,
  changeHandler: OnChangeHandler
): BuilderNode {
  const id = uuid();

  const data: StoryInfoGraphNode = {
    id: storyInfoNodeId,
    key: nodeKey(id, storyInfoNodeId),
    uuid: id,
    type: "storyInfo",
    language: languageCode,
    storyKey: id,
    onChange: changeHandler
  };

  const node = {
    id: String(data.id),
    type: data.type,
    dragHandle: '.custom-drag-handle',
    position: { x: 30, y: 30 },
    data
  };

  return node;
}

export const nodeKey = (uuid: string, nodeId: number) => `${uuid}_${nodeId}`;

const addEdge = (edges: BuilderEdge[], source: string, target: number, sourceHandle?: number) => {
  const normalizedSourceHandle = normalizeSourceHandle(sourceHandle);
  const edge = {
    id: buildEdgeId(source, target, normalizedSourceHandle),
    source,
    sourceHandle: normalizedSourceHandle,
    target: String(target)
  };

  edges.push(edge);
};
