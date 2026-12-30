"use client";

import "@puckeditor/core/no-external.css";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import Link from "next/link";
import {
  Puck,
  createUsePuck,
  useGetPuck,
  type Data,
  type Overrides,
  type Viewports,
} from "@puckeditor/core";
import { ArrowLeft, Save } from "lucide-react";
import { puckConfig } from "@/lib/puck/config";
import type { PublicNavItem } from "@/lib/navigation/defaults";
import { publishPage, saveDraft } from "@/lib/pages/actions";

const VIEWPORTS: Viewports = [
  { width: 360, height: "auto", label: "Mobile (360px)", icon: "Smartphone" },
  { width: 768, height: "auto", label: "Tablet (768px)", icon: "Tablet" },
  { width: 1280, height: "auto", label: "Desktop (1280px)", icon: "Monitor" },
];

type Toast = { type: "success" | "error"; message: string } | null;

function DraftActionButton({
  pageId,
  onResult,
}: {
  pageId: number;
  onResult: (toast: Toast) => void;
}) {
  const getPuck = useGetPuck();
  const [pending, startTransition] = useTransition();

  function handleSaveDraft() {
    const currentData = getPuck().appState.data;
    startTransition(async () => {
      const res = await saveDraft(pageId, currentData);
      if (res.ok) {
        onResult({ type: "success", message: "Draft berhasil disimpan." });
      } else {
        onResult({ type: "error", message: res.error });
      }
    });
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={handleSaveDraft}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 36,
        padding: "0 12px",
        borderRadius: 6,
        border: "1px solid #d4d4d8",
        background: "#ffffff",
        color: "#18181b",
        fontSize: 13,
        fontWeight: 600,
        cursor: pending ? "wait" : "pointer",
        opacity: pending ? 0.6 : 1,
      }}
    >
      <Save size={14} />
      {pending ? "Menyimpan..." : "Simpan Draft"}
    </button>
  );
}

const emptySubscribe = () => () => {};
const usePuckState = createUsePuck();

function collectOutlineLabels(node: unknown, map: Map<string, string>) {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectOutlineLabels(item, map);
    }
    return;
  }

  const record = node as Record<string, unknown>;
  const props =
    record.props && typeof record.props === "object" && !Array.isArray(record.props)
      ? (record.props as Record<string, unknown>)
      : null;

  if (props && typeof props.id === "string") {
    const customName =
      typeof props.outlineName === "string" ? props.outlineName.trim() : "";
    const anchorId =
      typeof props.anchorId === "string" ? props.anchorId.trim().replace(/^#+/, "") : "";

    if (customName) {
      map.set(props.id, customName);
    } else if (record.type === "Section" && anchorId) {
      map.set(props.id, `Section (#${anchorId})`);
    }
  }

  // Telusuri semua slot bersarang (content, col1..col4, dll.)
  for (const val of Object.values(record)) {
    if (val && typeof val === "object") {
      collectOutlineLabels(val, map);
    }
  }
}

function OutlineWithCustomNames({ children }: { children: React.ReactNode }) {
  const data = usePuckState((s) => s.appState.data);
  const isDragging = usePuckState((s) => s.appState.ui.isDragging);
  const containerRef = useRef<HTMLDivElement>(null);

  const labelMap = useMemo(() => {
    const map = new Map<string, string>();
    collectOutlineLabels(data.content, map);
    if (data.zones) {
      collectOutlineLabels(data.zones, map);
    }
    return map;
  }, [data]);

  useEffect(() => {
    const root = containerRef.current;
    // Jangan sentuh DOM saat sedang drag-and-drop agar tidak mengganggu/membekukan Outline DnD
    if (!root || isDragging) return;

    let rafId: number | null = null;
    const observer = new MutationObserver(() => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        applyLabels();
      });
    });

    const observe = () => {
      observer.observe(root, { childList: true, subtree: true });
    };

    const applyLabels = () => {
      observer.disconnect();
      try {
        root.querySelectorAll<HTMLLIElement>("li[data-puck-layer-tree-id]").forEach((li) => {
          const id = li.getAttribute("data-puck-layer-tree-id");
          if (!id) return;
          const nameEl = li.querySelector<HTMLElement>(
            ':scope > [role="group"] [class*="name"]',
          );
          if (!nameEl) return;

          if (nameEl.dataset.defaultLabel === undefined) {
            nameEl.dataset.defaultLabel = nameEl.textContent ?? "";
          }

          const custom = labelMap.get(id);
          const defaultLabel = nameEl.dataset.defaultLabel;
          if (custom) {
            if (nameEl.textContent !== custom) {
              nameEl.textContent = custom;
            }
            if (nameEl.title !== `${custom} (${defaultLabel})`) {
              nameEl.title = `${custom} (${defaultLabel})`;
            }
          } else {
            if (nameEl.textContent !== defaultLabel) {
              nameEl.textContent = defaultLabel;
            }
            if (nameEl.hasAttribute("title")) {
              nameEl.removeAttribute("title");
            }
          }
        });
      } finally {
        observe();
      }
    };

    applyLabels();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [labelMap, isDragging]);

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        minHeight: 0,
        minWidth: 0,
      }}
    >
      {children}
    </div>
  );
}

function IframeStyleSync({
  children,
  iframeDoc,
}: {
  children: React.ReactNode;
  iframeDoc?: Document;
}) {
  useEffect(() => {
    if (!iframeDoc || !iframeDoc.head || !iframeDoc.body || !iframeDoc.documentElement) {
      return;
    }

    const syncStyles = () => {
      if (!iframeDoc.head || !iframeDoc.body || !iframeDoc.documentElement) return;

      // Salin class variabel font (next/font) dari <html> host ke <html> iframe
      iframeDoc.documentElement.setAttribute("class", document.documentElement.className);
      iframeDoc.body.setAttribute("class", "bg-white font-sans text-zinc-900 antialiased");

      const existingHrefs = new Set(
        Array.from(iframeDoc.head.querySelectorAll('link[rel="stylesheet"]')).map((el) =>
          el.getAttribute("href"),
        ),
      );

      document.head.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
        const href = link.getAttribute("href");
        if (!href || existingHrefs.has(href)) return;
        const clone = iframeDoc.createElement("link");
        clone.rel = "stylesheet";
        clone.href = href;
        clone.setAttribute("data-host-synced", "true");
        iframeDoc.head.appendChild(clone);
        existingHrefs.add(href);
      });

      const existingStyles = new Set(
        Array.from(iframeDoc.head.querySelectorAll("style")).map((s) => s.textContent ?? ""),
      );

      document.head.querySelectorAll("style").forEach((styleEl) => {
        const content = styleEl.textContent ?? "";
        if (!content.trim() || existingStyles.has(content)) return;
        const clone = iframeDoc.createElement("style");
        clone.textContent = content;
        clone.setAttribute("data-host-synced", "true");
        iframeDoc.head.appendChild(clone);
        existingStyles.add(content);
      });
    };

    syncStyles();

    // Pantau perubahan stylesheet di host (misal saat Turbopack HMR di dev)
    const observer = new MutationObserver(() => syncStyles());
    observer.observe(document.head, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      iframeDoc.head
        ?.querySelectorAll('[data-host-synced="true"]')
        .forEach((el) => el.remove());
    };
  }, [iframeDoc]);

  return <>{children}</>;
}

export default function PageEditor({
  pageId,
  title,
  path,
  initialData,
  navItems,
}: {
  pageId: number;
  title: string;
  path: string;
  initialData: Data;
  navItems: PublicNavItem[];
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [toast, setToast] = useState<Toast>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handlePublish = useCallback(
    async (data: Data) => {
      const res = await publishPage(pageId, data);
      if (res.ok) {
        setToast({
          type: "success",
          message:
            "Halaman berhasil dipublikasikan. Aktifkan mode Custom di menu Pages agar tampil di website.",
        });
      } else {
        setToast({ type: "error", message: res.error });
      }
    },
    [pageId],
  );

  const overrides: Partial<Overrides> = useMemo(
    () => ({
      iframe: ({ children, document: iframeDoc }) => (
        <IframeStyleSync iframeDoc={iframeDoc}>{children}</IframeStyleSync>
      ),
      outline: ({ children }) => (
        <OutlineWithCustomNames>{children}</OutlineWithCustomNames>
      ),
      headerActions: ({ children }) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            href="/admin/pages"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 36,
              padding: "0 10px",
              borderRadius: 6,
              border: "1px solid #e4e4e7",
              background: "#fafafa",
              color: "#3f3f46",
              fontSize: 13,
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={14} />
            Kembali
          </Link>
          <DraftActionButton pageId={pageId} onResult={setToast} />
          {children}
        </div>
      ),
    }),
    [pageId],
  );

  return (
    <div className="relative min-h-dvh w-full">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[9999] flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[11px] underline opacity-80 hover:opacity-100"
          >
            Tutup
          </button>
        </div>
      )}

      {isClient ? (
        <Puck
          config={puckConfig}
          data={initialData}
          metadata={{ navItems }}
          headerTitle={title}
          headerPath={path}
          viewports={VIEWPORTS}
          iframe={{ enabled: true, waitForStyles: false, syncHostStyles: false }}
          overrides={overrides}
          onPublish={handlePublish}
        />
      ) : (
        <div className="flex min-h-dvh items-center justify-center bg-zinc-50 text-xs text-zinc-500">
          Memuat editor...
        </div>
      )}
    </div>
  );
}
