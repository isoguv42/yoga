"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { useBuilderStore } from "@/stores/builder-store";
import type { BuilderMutation } from "@/stores/builder-store";
import { saveStudioSnapshot } from "@/lib/api/studios";

const GrapesJSEditor = dynamic(() => import("@/components/builder/grapes-editor"), {
  ssr: false,
});

interface StudioBuilderClientProps {
  studioId: string;
  initialHtml: string;
  initialCss?: string;
  initialBlocks?: Record<string, unknown>;
}

export default function StudioBuilderClient({
  studioId,
  initialHtml,
  initialCss,
  initialBlocks,
}: StudioBuilderClientProps) {
  const setStudio = useBuilderStore((state) => state.setStudio);
  const setFromRemote = useBuilderStore((state) => state.setFromRemote);
  const setOutput = useBuilderStore((state) => state.setOutput);
  const html = useBuilderStore((state) => state.html);
  const css = useBuilderStore((state) => state.css);
  const blocks = useBuilderStore((state) => state.blocks);
  const isDirty = useBuilderStore((state) => state.isDirty);
  const applyMutations = useBuilderStore((state) => state.applyMutations);

  const [prompt, setPrompt] = useState("");
  const [assistantResponse, setAssistantResponse] = useState<string | null>(null);
  const [mutations, setMutations] = useState<BuilderMutation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setStudio(studioId);
    setFromRemote(initialHtml, initialCss, initialBlocks);
  }, [studioId, initialHtml, initialCss, initialBlocks, setStudio, setFromRemote]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt) return;

    setIsLoading(true);
    setAssistantResponse(null);

    try {
      const response = await fetch("/api/builder/commands", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studioId,
          prompt,
          context: {
            activeLayout: blocks,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Unknown error");
      }

      const parsedMutations: BuilderMutation[] = data.mutations ?? [];
      setAssistantResponse(data.plan ?? "No plan returned");
      setMutations(parsedMutations);
      applyMutations(parsedMutations);

      await saveStudioSnapshot(studioId, {
        html: useBuilderStore.getState().html,
        css: useBuilderStore.getState().css,
        blocks: useBuilderStore.getState().blocks,
      });
    } catch (error) {
      const err = error as Error;
      setAssistantResponse(`Error: ${err.message}`);
      setMutations([]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-[var(--ink)]">Studio Builder</h1>
            <p className="text-sm text-[var(--ink-muted)]">
              Drag blocks or ask the assistant for changes.
            </p>
          </div>
          <div className="flex gap-3">
            <button className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium">
              Preview
            </button>
            <PublishButton
              studioId={studioId}
              html={html}
              css={css}
              disabled={!isDirty}
              onSuccess={(data) => {
                setFromRemote(data.html, data.css, data.blocks ?? blocks);
              }}
            />
          </div>
        </div>
      </header>
      <main className="flex flex-1 overflow-hidden">
        <section className="flex-1 overflow-hidden">
          <GrapesJSEditor
            html={html}
            css={css}
            onChange={(htmlValue, cssValue) => {
              setOutput(htmlValue, cssValue);
            }}
          />
        </section>
        <aside className="w-96 border-l border-[var(--border)] bg-[var(--surface-elevated)] p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--ink-muted)]">
            Assistant
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-muted)]">
            Ask for layout updates, color tweaks, or content edits. We log every change for undo/redo.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
            <textarea
              className="h-32 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--ink)]"
              placeholder="Örn: Hero bölümüne günlük sınıf vurgusu ekle"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {isLoading ? "Çalışıyor..." : "Komutu gönder"}
            </button>
          </form>
          {assistantResponse ? (
            <div className="mt-4 space-y-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                  Plan
                </p>
                <p className="mt-2 text-sm text-[var(--ink)]">{assistantResponse}</p>
              </div>
              {mutations.length > 0 ? (
                <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                    Proposed Mutations
                  </p>
                  <ul className="mt-2 space-y-2 text-xs text-[var(--ink)]">
                    {mutations.map((mutation, index) => (
                      <li key={index} className="rounded bg-[var(--surface-muted)] p-2">
                        <strong>{mutation.action}</strong>
                        {mutation.targetId ? <span> → {mutation.targetId}</span> : null}
                        {mutation.notes ? <p>{mutation.notes}</p> : null}
                        {mutation.block ? (
                          <pre className="mt-1 max-h-24 overflow-y-auto rounded bg-[var(--surface)] p-2 text-[10px]">
                            {JSON.stringify(mutation.block, null, 2)}
                          </pre>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </aside>
      </main>
    </div>
  );
}

function PublishButton({
  studioId,
  html,
  css,
  disabled,
  onSuccess,
}: {
  studioId: string;
  html: string;
  css: string;
  disabled: boolean;
  onSuccess?: (data: { html: string; css: string; blocks?: Record<string, unknown>; version: number }) => void;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

  async function handlePublish() {
    if (disabled || !html) return;
    setStatus("saving");

    try {
      const response = await fetch(`/api/studios/${studioId}/publish`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ html, css }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Publish failed");
      }

      onSuccess?.({ html: data.html, css: data.css, blocks: data.blocks, version: data.version });
      setStatus("success");
    } catch (error) {
      console.error(error);
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  return (
    <button
      onClick={handlePublish}
      disabled={disabled || status === "saving"}
      className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
    >
      {status === "saving"
        ? "Kaydediliyor..."
        : status === "success"
          ? "Kaydedildi"
          : status === "error"
            ? "Hata"
            : "Publish"}
    </button>
  );
}

