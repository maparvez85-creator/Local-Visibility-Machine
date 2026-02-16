
export interface BusinessProfile {
  name: string;
  type: string;
  address: string;
  phone: string;
  tone: string;
  zip: string;
  city: string;
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export type VideoAspectRatio = "16:9" | "9:16";

export interface ViralVideoBlueprint {
  title: string;
  concept: {
    relatable: string;
    relevant: string;
    shareable: string;
  };
  hook: {
    visualHook: string;
    verbalHook: string;
    textHook: string;
  };
  script: {
    scene: number;
    visual: string;
    dialogue: string;
  }[];
  outro: {
    highNoteCut: string;
    callToAction: string;
  };
  posting: {
    caption: string;
    hashtags: string[];
    audioSuggestion: string;
  };
}