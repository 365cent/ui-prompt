export type Language = "en-US" | "zh-CN";
export type UrlLang = "en" | "zh";

export type I18nText =
  | string
  | {
      "en-US"?: string;
      "zh-CN"?: string;
      [key: string]: string | undefined;
    };

export interface StyleTemplate {
  id: string;
  title: I18nText;
  hasFullHtml: boolean;
  hasFullCss: boolean;
  hasFullJsx: boolean;
  compiledJsxFile: string | null;
  compiledComponentName: string | null;
  hasCustomPrompt: boolean;
  hasStylePrompt: boolean;
}

export interface StyleFamily {
  id: string;
  familyId: string;
  category: string;
  primaryCategory: string;
  categories: string[];
  name: I18nText;
  description: I18nText;
  tags: string[];
  relatedStyles: string[];
  colorScheme: string | null;
  hasDemoHtml: boolean;
  hasDemoCss: boolean;
  hasDemoJsx: boolean;
  hasCustomPrompt: boolean;
  hasStylePrompt: boolean;
  templates: StyleTemplate[];
}

export interface StyleCategory {
  id: string;
  name: string;
  families: StyleFamily[];
}

export interface StyleCatalog {
  version: string;
  total: number;
  categories: StyleCategory[];
}

export interface ComponentVariant {
  id: string;
  name: I18nText;
  description: I18nText;
  hasDemoHtml: boolean;
  hasDemoCss: boolean;
  hasCustomPrompt: boolean;
  hasStylePrompt: boolean;
}

export interface ComponentItem {
  id: string;
  category: string;
  name: I18nText;
  description: I18nText;
  tags: string[];
  hasCustomPrompt: boolean;
  variants: ComponentVariant[];
}

export interface ComponentCategory {
  id: string;
  key: string;
  name: I18nText;
  components: ComponentItem[];
}

export interface ComponentCatalog {
  version: string;
  total: number;
  categories: ComponentCategory[];
}

export interface BilingualPromptPair {
  customPrompt: string;
  stylePrompt: string;
}
