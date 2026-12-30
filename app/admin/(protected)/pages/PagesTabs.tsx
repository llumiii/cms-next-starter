"use client";

import { useState } from "react";
import { FileCode2, FolderTree, LayoutTemplate } from "lucide-react";
import type { AdminSiteLayoutRow } from "@/lib/layouts/admin-queries";
import type { AdminNavTopItem } from "@/lib/navigation/admin-queries";
import type { AdminSitePageRow } from "@/lib/pages/admin-queries";
import NavTreeManager from "./NavTreeManager";
import SiteLayoutsTable from "./SiteLayoutsTable";
import SitePagesTable from "./SitePagesTable";

export default function PagesTabs({
  pages,
  layouts,
  navTree,
}: {
  pages: AdminSitePageRow[];
  layouts: AdminSiteLayoutRow[];
  navTree: AdminNavTopItem[];
}) {
  const [tab, setTab] = useState<"pages" | "layouts" | "navbar">("pages");

  const navGroups = navTree
    .filter((item) => item.href === null)
    .map((item) => ({ id: item.id, label: item.label }));

  const pageIdByPath: Record<string, number> = {};
  for (const p of pages) {
    pageIdByPath[p.path] = p.id;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e1e3ea] pb-3">
        <div className="inline-flex rounded-xl border border-[#e1e3ea] bg-white p-1 shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === "pages"
                ? "bg-[#056ee9] text-white shadow-xs"
                : "text-[#4b5675] hover:bg-[#f9f9fb] hover:text-[#071437]"
            }`}
          >
            <FileCode2 size={14} />
            Halaman Website
          </button>
          <button
            type="button"
            onClick={() => setTab("layouts")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === "layouts"
                ? "bg-[#056ee9] text-white shadow-xs"
                : "text-[#4b5675] hover:bg-[#f9f9fb] hover:text-[#071437]"
            }`}
          >
            <LayoutTemplate size={14} />
            Layout
          </button>
          <button
            type="button"
            onClick={() => setTab("navbar")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === "navbar"
                ? "bg-[#056ee9] text-white shadow-xs"
                : "text-[#4b5675] hover:bg-[#f9f9fb] hover:text-[#071437]"
            }`}
          >
            <FolderTree size={14} />
            Menu Navbar
          </button>
        </div>
      </div>

      {tab === "pages" ? (
        <SitePagesTable pages={pages} layouts={layouts} navGroups={navGroups} />
      ) : tab === "layouts" ? (
        <SiteLayoutsTable layouts={layouts} />
      ) : (
        <NavTreeManager initialTree={navTree} pageIdByPath={pageIdByPath} />
      )}
    </div>
  );
}
