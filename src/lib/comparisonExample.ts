import type { Recipe } from "../types";

const sample: Recipe = {
  id: "example-neon-base",
  title: "Amber neon",
  status: "draft",
  modality: "text_to_image",
  positivePrompt: "cinematic night street, wet pavement, lone figure with a clear umbrella, teal and amber neon",
  positiveTranslation: "",
  negativePrompt: "daylight, text, watermark",
  negativeTranslation: "",
  modelName: "DreamShaper XL Turbo",
  loras: [],
  params: { width: 832, height: 1248, sampler: "dpmpp_2m", scheduler: "karras", steps: 8, cfg: 2, seed: "42819376" },
  assets: [],
  tagIds: [],
  notes: "",
  favorite: false,
  rating: 0,
  usageCount: 0,
  promptModel: "general",
  createdAt: "",
  updatedAt: "",
};

export const comparisonExample: Recipe[] = [
  {
    ...sample,
    assets: [{
      id: "example-neon-amber-cover",
      name: "Amber neon",
      mimeType: "image/jpeg",
      url: `${import.meta.env.BASE_URL}samples/neon-street.jpg`,
    }],
  },
  {
    ...sample,
    id: "example-neon-cool",
    title: "Blue-violet neon",
    positivePrompt: "cinematic night street, wet pavement, lone figure with a clear umbrella, blue-violet neon",
    loras: [{
      resourceId: "example-film-grain",
      name: "Film grain",
      modelStrength: 0.65,
      clipStrength: 0.65,
      order: 0,
      triggerWords: [],
      enabledTriggerWords: [],
    }],
    params: { ...sample.params, steps: 12 },
    assets: [{
      id: "example-neon-cool-cover",
      name: "Blue-violet neon",
      mimeType: "image/jpeg",
      url: `${import.meta.env.BASE_URL}samples/neon-street-cool.jpg`,
    }],
  },
];
