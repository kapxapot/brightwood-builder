import type { Node } from "reactflow";
import type { EffectDefinition, StoryData } from "@/entities/story-data";
import type { GraphNode } from "@/entities/story-node";
import { createInitialState } from "./story-state";

type Overrides = {
  conditions?: StoryData["conditions"];
  effects?: EffectDefinition[];
};

export function getStoryCodeContext(nodes: Node<GraphNode>[], overrides: Overrides = {}) {
  const info = nodes.find(node => node.data.type === "storyInfo");
  const data = info?.data.type === "storyInfo" ? info.data.data : undefined;
  const storyData: StoryData = { ...data, ...overrides };
  return { state: createInitialState(storyData), storyData };
}
