/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

declare module "virtual:extensions" {
  import type { Extension } from "@/data/schema";
  export const extensions: Extension[];
}
