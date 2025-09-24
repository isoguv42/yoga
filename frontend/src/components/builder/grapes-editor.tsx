"use client";

import { useEffect, useRef } from "react";

import type grapesjs from "grapesjs";

import { useBuilderStore } from "@/stores/builder-store";

interface GrapesEditorProps {
  html: string;
  css?: string;
  onChange?: (html: string, css: string) => void;
}

export default function GrapesEditor({ html, css, onChange }: GrapesEditorProps) {
  const setEditor = useBuilderStore((state) => state.setEditor);
  const editorRef = useRef<grapesjs.Editor | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    async function loadEditor() {
      if (!containerRef.current) return;
      const grapes = await import("grapesjs");

      if (editorRef.current) {
        editorRef.current.destroy();
      }

      const editor = grapes.default.init({
        container: containerRef.current,
        storageManager: false,
        blockManager: {
          blocks: [],
        },
      });

      editor.Panels.getPanels().reset();
      editor.setComponents(html);
      if (css) {
        editor.setStyle(css);
      }

      const emitChange = () => {
        if (!onChange || isSyncingRef.current) return;
        onChange(editor.getHtml(), editor.getCss());
      };

      editor.on("component:add", emitChange);
      editor.on("component:update", emitChange);
      editor.on("component:remove", emitChange);

      editorRef.current = editor;
      setEditor(editor);
    }

    loadEditor();

    return () => {
      editorRef.current?.destroy();
      editorRef.current = null;
      setEditor(null);
    };
  }, [html, css, onChange, setEditor]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const currentHtml = editor.getHtml();
    const currentCss = editor.getCss();

    if (currentHtml === html && currentCss === (css ?? "")) {
      return;
    }

    isSyncingRef.current = true;
    editor.setComponents(html);
    editor.setStyle(css ?? "");
    isSyncingRef.current = false;
  }, [html, css]);

  return <div ref={containerRef} className="h-full w-full bg-white" />;
}

