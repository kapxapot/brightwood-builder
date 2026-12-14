import { toArray } from "@/lib/common";
import type { ConditionExpression, EffectInvocation, StoryData } from "./story-data";

export type NodeId = number;
export type Text = string | string[];

export const isEmptyText = (text: Text) => toArray(text).join().length === 0;

export type Action = {
  id?: NodeId;
  label: string;
  condition?: ConditionExpression;
  effects?: EffectInvocation[];
};

export type Link = {
  id?: NodeId;
  weight: number;
  condition?: ConditionExpression;
  effects?: EffectInvocation[];
};

export type NodeEvent = {
  type: "handleRemoved" | "actionsReordered" | "linksReordered" | "redirectTriggersReordered",
  handle?: string
};

export type OnChangeHandler = (data: GraphNode, event?: NodeEvent) => void;

type BaseGraphNode = {
  id: NodeId;
  key: string;
  position?: number[];
  onChange?: OnChangeHandler;
};

type BaseStoryNode = BaseGraphNode & {
  label?: string | NodeId;
  text: Text;
  entryEffects?: EffectInvocation[];
};

export type ActionStoryNode = BaseStoryNode & {
  type: "action";
  actions: Action[];
};

export type SkipStoryNode = BaseStoryNode & {
  type: "skip";
  nextId?: NodeId;
};

export type RedirectStoryNode = BaseStoryNode & {
  type: "redirect";
  links: Link[];
};

export type FinishStoryNode = BaseStoryNode & {
  type: "finish";
};

export type StoryInfoGraphNode = BaseGraphNode & {
  type: "storyInfo";
  uuid: string;
  position?: number[];
  title?: string;
  description?: string;
  cover?: string;
  language?: string;
  startId?: NodeId;
  statusLine?: string;
  data?: StoryData;
  storyKey: string;
  onChange?: OnChangeHandler;
};

export type StoryNode = ActionStoryNode
  | SkipStoryNode
  | RedirectStoryNode
  | FinishStoryNode;

export type GraphNode = StoryNode | StoryInfoGraphNode;

export type StoryNodeType = StoryNode["type"];
export type GraphNodeType = GraphNode["type"];
