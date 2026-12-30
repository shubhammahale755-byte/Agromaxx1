export interface CropInput {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface TreeLeaf {
  leaf: true;
  counts: number[];
}

export interface TreeSplit {
  f: number; // feature index: 0=N, 1=P, 2=K, 3=temp, 4=humidity, 5=ph, 6=rainfall
  t: number; // threshold
  l: TreeNode;
  r: TreeNode;
}

export type TreeNode = TreeLeaf | TreeSplit;

export interface CropModelData {
  format?: string;
  classes: string[];
  features: string[];
  trees: TreeNode[];
}

export interface CropPredictionItem {
  crop: string;
  probability: number;
  percentage: number;
}

export interface CropPredictionResult {
  topCrop: string;
  top3: CropPredictionItem[];
}

const EXPECTED_FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"];

function isValidNode(node: unknown, classCount: number): node is TreeNode {
  if (!node || typeof node !== "object") return false;
  const obj = node as Record<string, unknown>;
  if (obj.leaf === true) {
    return (
      Array.isArray(obj.counts) &&
      obj.counts.length === classCount &&
      obj.counts.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)
    );
  }
  if (
    typeof obj.f === "number" &&
    Number.isInteger(obj.f) &&
    obj.f >= 0 &&
    obj.f < 7 &&
    typeof obj.t === "number" &&
    Number.isFinite(obj.t)
  ) {
    return isValidNode(obj.l, classCount) && isValidNode(obj.r, classCount);
  }
  return false;
}

export function validateCropModelJson(parsed: unknown): CropModelData {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Model JSON must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.classes) || obj.classes.length < 2) {
    throw new Error("Model JSON must include a 'classes' array with at least 2 crops.");
  }
  const classes = obj.classes.map((c) => {
    if (typeof c !== "string" || !c.trim()) {
      throw new Error("All crop class names must be non-empty strings.");
    }
    return c.trim();
  });

  if (!Array.isArray(obj.trees) || obj.trees.length === 0) {
    throw new Error("Model JSON must include at least one decision tree.");
  }

  for (let i = 0; i < obj.trees.length; i++) {
    if (!isValidNode(obj.trees[i], classes.length)) {
      throw new Error(`Invalid decision tree structure at index ${i}.`);
    }
  }

  const features =
    Array.isArray(obj.features) && obj.features.length === 7
      ? obj.features.map((f) => String(f))
      : EXPECTED_FEATURES;

  return {
    format: typeof obj.format === "string" ? obj.format : "agromaxx-rf-v1",
    classes,
    features,
    trees: obj.trees as TreeNode[],
  };
}

export async function loadCropModelFromServer(): Promise<{
  model: CropModelData | null;
  error: string | null;
}> {
  try {
    const res = await fetch("/crop_model.json", { cache: "no-store" });
    if (!res.ok) {
      return { model: null, error: res.status === 404 ? "MISSING" : `HTTP ${res.status}` };
    }
    const parsed: unknown = await res.json();
    const model = validateCropModelJson(parsed);
    return { model, error: null };
  } catch (err) {
    return {
      model: null,
      error: err instanceof Error ? err.message : "Could not load crop_model.json",
    };
  }
}

function traverseTree(node: TreeNode, vec: number[]): number[] {
  let curr = node;
  let guard = 0;
  while (!("leaf" in curr) && guard < 128) {
    curr = vec[curr.f] <= curr.t ? curr.l : curr.r;
    guard += 1;
  }
  if ("leaf" in curr) {
    const sum = curr.counts.reduce((a, b) => a + b, 0);
    if (sum <= 0) return curr.counts.map(() => 0);
    return curr.counts.map((c) => c / sum);
  }
  return [];
}

export function predictCrop(
  model: CropModelData,
  input: CropInput
): CropPredictionResult {
  const vec = [
    input.N,
    input.P,
    input.K,
    input.temperature,
    input.humidity,
    input.ph,
    input.rainfall,
  ];
  const classCount = model.classes.length;
  const totals = new Array<number>(classCount).fill(0);

  for (const tree of model.trees) {
    const probs = traverseTree(tree, vec);
    for (let i = 0; i < classCount; i++) {
      totals[i] += probs[i] || 0;
    }
  }

  const treeCount = model.trees.length || 1;
  const ranked: CropPredictionItem[] = model.classes
    .map((crop, idx) => {
      const probability = totals[idx] / treeCount;
      return {
        crop,
        probability,
        percentage: Math.round(probability * 10000) / 100,
      };
    })
    .sort((a, b) => b.probability - a.probability);

  const top3 = ranked.slice(0, 3);
  return {
    topCrop: top3[0]?.crop ?? model.classes[0],
    top3,
  };
}
