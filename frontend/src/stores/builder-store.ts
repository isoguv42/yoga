import { create } from "zustand";

type BuilderMutation = {
  action: "add_block" | "update_block" | "remove_block";
  targetId?: string;
  block?: Record<string, unknown>;
  notes?: string;
};

type GrapesEditorInstance = import("grapesjs").Editor;

interface BuilderState {
  studioId: string | null;
  html: string;
  css: string;
  blocks: Record<string, unknown>;
  isDirty: boolean;
  editor: GrapesEditorInstance | null;
  setStudio: (studioId: string) => void;
  setFromRemote: (html: string, css?: string, blocks?: Record<string, unknown>) => void;
  setOutput: (html: string, css: string) => void;
  setBlocks: (blocks: Record<string, unknown>) => void;
  setClean: (html: string, css: string, blocks?: Record<string, unknown>) => void;
  setEditor: (editor: GrapesEditorInstance | null) => void;
  applyMutations: (mutations: BuilderMutation[]) => void;
}

export const useBuilderStore = create<BuilderState>((set, get) => ({
  studioId: null,
  html: "",
  css: "",
  blocks: {},
  isDirty: false,
  editor: null,
  setStudio(studioId) {
    set({ studioId });
  },
  setFromRemote(html, css = "", blocks = {}) {
    set({ html, css, blocks, isDirty: false });
  },
  setOutput(html, css) {
    set((state) => ({
      html,
      css,
      isDirty: state.html !== html || state.css !== css,
    }));
  },
  setBlocks(blocks) {
    set({ blocks, isDirty: true });
  },
  setClean(html, css, blocks = {}) {
    set({ html, css, blocks, isDirty: false });
  },
  setEditor(editor) {
    set({ editor });
  },
  applyMutations(mutations) {
    const editor = get().editor;
    if (!editor || mutations.length === 0) {
      return;
    }

    const currentBlocks = { ...get().blocks };
    const wrapper = editor.getWrapper();

    mutations.forEach((mutation) => {
      try {
        if (mutation.action === "add_block" && mutation.block && typeof mutation.block.html === "string") {
          const added = editor.addComponents(mutation.block.html as string);
          const firstComponent = Array.isArray(added) ? added[0] : added;
          if (firstComponent) {
            const id = firstComponent.getId();
            currentBlocks[id] = mutation.block;
          }
        }

        if (mutation.action === "update_block" && mutation.targetId && mutation.block && typeof mutation.block.html === "string") {
          const component = wrapper.find(`#${mutation.targetId}`)[0];
          if (component) {
            component.replaceWith(mutation.block.html as string);
            currentBlocks[mutation.targetId] = mutation.block;
          }
        }

        if (mutation.action === "remove_block" && mutation.targetId) {
          const component = wrapper.find(`#${mutation.targetId}`)[0];
          if (component) {
            component.remove();
            delete currentBlocks[mutation.targetId];
          }
        }
      } catch (error) {
        console.error("Failed to apply mutation", mutation, error);
      }
    });

    const html = editor.getHtml();
    const css = editor.getCss();

    set({ html, css, blocks: currentBlocks, isDirty: true });
  },
}));

export type { BuilderMutation };

