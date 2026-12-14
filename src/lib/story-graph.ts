import { StoryGraph, buildNewStoryNode, buildStoryGraph, buildStoryGraphEdges, defaultViewport, nodeKey } from "@/builders/story-graph-builder";
import { Story } from "@/entities/story";
import { OnChangeHandler } from "@/entities/story-node";
import { fetchCurrentStoryId, fetchStory } from "@/lib/storage";
import { storySchema } from "@/schemas/story-schema";
import { ZodError } from "zod";
import { Translator } from "./types";
import { v4 as uuid } from "uuid";

type StoryGraphResult = {
  storyGraph: StoryGraph;
  isNewStory: boolean;
};

export function initStoryGraph(
  languageCode: string,
  changeHandler: OnChangeHandler
): StoryGraphResult {
  const currentStoryId = fetchCurrentStoryId();

  const storyGraph = currentStoryId
    ? loadStoryGraph(currentStoryId, changeHandler)
    : null;

  if (storyGraph) {
    return {
      storyGraph,
      isNewStory: false
    };
  }

  return {
    storyGraph: newStoryGraph(languageCode, changeHandler),
    isNewStory: true,
  };
}

export function loadStoryGraph(
  storyId: string,
  changeHandler: OnChangeHandler
): StoryGraph | null {
  const storyGraph = fetchStory(storyId);

  if (!storyGraph) {
    return null;
  }

  return applyContext(storyGraph, changeHandler);
}

export function parseStoryGraph(
  text: string,
  changeHandler: OnChangeHandler
): StoryGraph {
  const story = storySchema.parse(JSON.parse(text));

  return buildStoryGraph(story as Story, changeHandler);
}

export function newStoryGraph(languageCode: string, changeHandler: OnChangeHandler): StoryGraph {
  return ({
    nodes: [
      buildNewStoryNode(languageCode, changeHandler)
    ],
    edges: [],
    viewport: defaultViewport
  });
}

export function getParseErrorMessage(t: Translator, error: unknown): string {
  if (error instanceof ZodError) {
    const issues = error.issues;
    const showPaths = 3;

    const paths = issues.slice(0, showPaths)
      .map(issue => issue.path)
      .map(path => JSON.stringify(path));

    const formatTotal = (count: number) => t("{{count}} in total", { count });

    const total = (issues.length > showPaths)
      ? ` (${formatTotal(issues.length)})`
      : "";

    return `${t("Malformed story JSON.")} ${t("Incorrect values")}): ${paths.join(", ")}${total}.`;
  }

  const message = (error instanceof SyntaxError)
    ? error.message
    : null;

  return `${t("Failed to parse JSON")}${message ? `: ${message}` : ""}.`;
}

function applyContext(
  storyGraph: StoryGraph,
  changeHandler: OnChangeHandler
): StoryGraph {
  const storyKey = uuid();
  const nodes = storyGraph.nodes.map(node => {
    let data = node.data;

    if (data.type === "storyInfo") {
      // Older Builder versions stored prefix on the story-info node.
      const { prefix, ...storyInfo } = data as typeof data & { prefix?: string };
      data = {
        ...storyInfo,
        statusLine: storyInfo.statusLine ?? prefix,
        storyKey
      };
    }

    node.data = {
      ...data,
      key: nodeKey(storyKey, data.id),
      onChange: changeHandler
    };

    return node;
  });

  return {
    ...storyGraph,
    nodes,
    edges: buildStoryGraphEdges(nodes)
  };
}
