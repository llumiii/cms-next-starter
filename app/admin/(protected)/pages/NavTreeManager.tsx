"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CornerDownRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FolderTree,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { AdminNavChild, AdminNavTopItem } from "@/lib/navigation/admin-queries";
import { normalizePagePath } from "@/lib/pages/constants";
import { deleteNavItem, reorderNavItems, toggleNavItemVisible } from "./actions";
import NavFormModal, { type EditableNavItem, type NavGroupOption } from "./NavFormModal";

function SortableChildRow({
  child,
  linkedPageId,
  disabled,
  onToggleVisible,
  onEdit,
  onDelete,
}: {
  child: AdminNavChild;
  linkedPageId?: number;
  disabled: boolean;
  onToggleVisible: (id: number, nextVisible: boolean) => void;
  onEdit: (item: EditableNavItem) => void;
  onDelete: (id: number, label: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: child.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isExternal = child.href.startsWith("https://") || child.href.startsWith("http://");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f1f4] bg-[#fafbfc] py-2.5 pl-9 pr-4 transition-colors hover:bg-[#f4f6fa] sm:pl-12 sm:pr-5 ${
        isDragging ? "relative z-20 rounded-xl bg-white shadow-md ring-1 ring-[#1b84ff]/30" : ""
      } ${!child.isVisible ? "opacity-75" : ""}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-label={`Ubah urutan ${child.label}`}
          className="flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-[#5f6b7d] hover:bg-slate-200/70 hover:text-[#071437] active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>

        <CornerDownRight size={14} className="shrink-0 text-[#99a1b7]" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-xs font-semibold text-[#071437]">{child.label}</span>
            {!child.isVisible && (
              <span className="inline-flex items-center rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#4b5675]">
                Tersembunyi
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#5f6b7d]">
            <span className="truncate font-mono">{child.href}</span>
            {(isExternal || child.openInNewTab) && (
              <ExternalLink size={11} className="shrink-0 text-[#99a1b7]" aria-label="Buka di tab baru" />
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {linkedPageId !== undefined && (
          <Link
            href={`/page/edit/${linkedPageId}`}
            title="Edit konten halaman di Puck"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 text-[11px] font-semibold text-[#0b63c9] transition-colors hover:bg-blue-100"
          >
            <FileCode2 size={12} />
            <span className="hidden sm:inline">Edit Halaman</span>
          </Link>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={() => onToggleVisible(child.id, !child.isVisible)}
          aria-label={child.isVisible ? `Sembunyikan ${child.label}` : `Tampilkan ${child.label}`}
          title={child.isVisible ? "Sembunyikan dari navbar" : "Tampilkan di navbar"}
          className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
            child.isVisible
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              : "border-[#e1e3ea] bg-white text-[#5f6b7d] hover:bg-slate-100"
          }`}
        >
          {child.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
          <span className="hidden sm:inline">{child.isVisible ? "Tampil" : "Sembunyi"}</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onEdit({
              id: child.id,
              label: child.label,
              href: child.href,
              parentId: child.parentId,
              openInNewTab: child.openInNewTab,
              isVisible: child.isVisible,
            })
          }
          aria-label={`Edit ${child.label}`}
          title="Edit menu"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff] disabled:opacity-50"
        >
          <Pencil size={12} />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onDelete(child.id, child.label)}
          aria-label={`Hapus ${child.label}`}
          title="Hapus menu"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#5f6b7d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

function SortableTopItem({
  item,
  pageIdByPath,
  disabled,
  sensors,
  onToggleVisible,
  onEdit,
  onDelete,
  onReorderChildren,
}: {
  item: AdminNavTopItem;
  pageIdByPath: Record<string, number>;
  disabled: boolean;
  sensors: ReturnType<typeof useSensors>;
  onToggleVisible: (id: number, nextVisible: boolean) => void;
  onEdit: (item: EditableNavItem) => void;
  onDelete: (id: number, label: string) => void;
  onReorderChildren: (parentId: number, activeId: number, overId: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isGroup = item.href === null;
  const isExternal = Boolean(
    item.href && (item.href.startsWith("https://") || item.href.startsWith("http://")),
  );
  const linkedPageId =
    item.href && !isExternal ? pageIdByPath[normalizePagePath(item.href)] : undefined;

  function handleChildDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onReorderChildren(item.id, Number(active.id), Number(over.id));
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border-b border-[#f1f1f4] last:border-b-0 ${
        isDragging ? "relative z-30 rounded-xl bg-white shadow-lg ring-1 ring-[#1b84ff]/40" : ""
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#f9f9fb] sm:px-5 ${
          !item.isVisible ? "opacity-75" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            aria-label={`Ubah urutan ${item.label}`}
            className="flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-[#5f6b7d] hover:bg-slate-200/70 hover:text-[#071437] active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={15} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-xs font-bold text-[#071437]">{item.label}</span>
              {isGroup && (
                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0b63c9] ring-1 ring-blue-200/60">
                  Dropdown
                </span>
              )}
              {!item.isVisible && (
                <span className="inline-flex items-center rounded-md bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-[#4b5675]">
                  Tersembunyi
                </span>
              )}
            </div>

            {isGroup ? (
              <p className="mt-0.5 text-[11px] text-[#5f6b7d]">
                {item.children.length === 0
                  ? "Belum ada submenu (tidak tampil di navbar)"
                  : `${item.children.filter((c) => c.isVisible).length} dari ${item.children.length} submenu tampil`}
              </p>
            ) : (
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#5f6b7d]">
                <span className="truncate font-mono">{item.href}</span>
                {(isExternal || item.openInNewTab) && (
                  <ExternalLink size={11} className="shrink-0 text-[#99a1b7]" aria-label="Buka di tab baru" />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {linkedPageId !== undefined && (
            <Link
              href={`/page/edit/${linkedPageId}`}
              title="Edit konten halaman di Puck"
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 text-[11px] font-semibold text-[#0b63c9] transition-colors hover:bg-blue-100"
            >
              <FileCode2 size={12} />
              <span className="hidden sm:inline">Edit Halaman</span>
            </Link>
          )}

          <button
            type="button"
            disabled={disabled}
            onClick={() => onToggleVisible(item.id, !item.isVisible)}
            aria-label={item.isVisible ? `Sembunyikan ${item.label}` : `Tampilkan ${item.label}`}
            title={item.isVisible ? "Sembunyikan dari navbar" : "Tampilkan di navbar"}
            className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
              item.isVisible
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-[#e1e3ea] bg-white text-[#5f6b7d] hover:bg-slate-100"
            }`}
          >
            {item.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
            <span className="hidden sm:inline">{item.isVisible ? "Tampil" : "Sembunyi"}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onEdit({
                id: item.id,
                label: item.label,
                href: item.href,
                parentId: null,
                openInNewTab: item.openInNewTab,
                isVisible: item.isVisible,
                hasChildren: item.children.length > 0,
              })
            }
            aria-label={`Edit ${item.label}`}
            title="Edit menu"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#4b5675] transition-colors hover:border-[#1b84ff] hover:bg-blue-50 hover:text-[#1b84ff] disabled:opacity-50"
          >
            <Pencil size={12} />
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onDelete(item.id, item.label)}
            aria-label={`Hapus ${item.label}`}
            title="Hapus menu"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e1e3ea] bg-white text-[#5f6b7d] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {isGroup && item.children.length > 0 && (
        <DndContext
          id={`nav-group-${item.id}`}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleChildDragEnd}
        >
          <SortableContext
            items={item.children.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <div>
              {item.children.map((child) => {
                const childExternal =
                  child.href.startsWith("https://") || child.href.startsWith("http://");
                const childPageId = !childExternal
                  ? pageIdByPath[normalizePagePath(child.href)]
                  : undefined;
                return (
                  <SortableChildRow
                    key={child.id}
                    child={child}
                    linkedPageId={childPageId}
                    disabled={disabled}
                    onToggleVisible={onToggleVisible}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

export default function NavTreeManager({
  initialTree,
  pageIdByPath = {},
}: {
  initialTree: AdminNavTopItem[];
  pageIdByPath?: Record<string, number>;
}) {
  const [tree, setOptimisticTree] = useOptimistic(initialTree);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EditableNavItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const groups: NavGroupOption[] = tree
    .filter((item) => item.href === null)
    .map((item) => ({ id: item.id, label: item.label }));

  const totalItems = tree.reduce((sum, item) => sum + 1 + item.children.length, 0);

  function openAdd() {
    setEditingItem(null);
    setModalOpen(true);
  }

  function openEdit(item: EditableNavItem) {
    setEditingItem(item);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingItem(null);
  }

  function handleToggleVisible(id: number, nextVisible: boolean) {
    setError(null);
    startTransition(async () => {
      const res = await toggleNavItemVisible(id, nextVisible);
      if (!res.ok) setError(res.error);
    });
  }

  function handleDelete(id: number, label: string) {
    if (!window.confirm(`Hapus menu "${label}"?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteNavItem(id);
      if (!res.ok) setError(res.error);
    });
  }

  function handleTopDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = tree.findIndex((i) => i.id === Number(active.id));
    const newIndex = tree.findIndex((i) => i.id === Number(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const next = arrayMove(tree, oldIndex, newIndex);
    setError(null);

    startTransition(async () => {
      setOptimisticTree(next);
      const res = await reorderNavItems(
        null,
        next.map((i) => i.id),
      );
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  function handleReorderChildren(parentId: number, activeId: number, overId: number) {
    const parentIndex = tree.findIndex((i) => i.id === parentId);
    if (parentIndex === -1) return;

    const parent = tree[parentIndex];
    const oldIndex = parent.children.findIndex((c) => c.id === activeId);
    const newIndex = parent.children.findIndex((c) => c.id === overId);
    if (oldIndex === -1 || newIndex === -1) return;

    const nextChildren = arrayMove(parent.children, oldIndex, newIndex);
    const nextTree = tree.map((item, idx) =>
      idx === parentIndex ? { ...item, children: nextChildren } : item,
    );
    setError(null);

    startTransition(async () => {
      setOptimisticTree(nextTree);
      const res = await reorderNavItems(
        parentId,
        nextChildren.map((c) => c.id),
      );
      if (!res.ok) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#071437] sm:text-2xl">
            Pages &amp; Navigasi
          </h1>
          <p className="mt-1 text-xs text-[#5f6b7d]">
            Atur menu yang tampil di navbar website. Seret ikon pegangan untuk mengubah urutan dalam level yang sama.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#056ee9] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0b63c9]"
        >
          <Plus size={14} />
          Tambah Menu
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-[11px] font-semibold underline hover:text-red-900"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#e1e3ea] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between border-b border-[#f1f1f4] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1b84ff]">
              <FolderTree size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#071437]">Struktur Menu Navbar</h2>
              <p className="text-[11px] text-[#5f6b7d]">
                Untuk memindahkan item antar grup, gunakan tombol Edit dan ubah pilihan Induk Dropdown.
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#5f6b7d]">
            {totalItems} item
          </span>
        </div>

        {tree.length === 0 ? (
          <div className="px-5 py-12 text-center text-xs text-[#5f6b7d]">
            Belum ada menu navigasi di database. Navbar publik saat ini menggunakan menu bawaan.
          </div>
        ) : (
          <DndContext
            id="nav-top-level"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleTopDragEnd}
          >
            <SortableContext
              items={tree.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div>
                {tree.map((item) => (
                  <SortableTopItem
                    key={item.id}
                    item={item}
                    pageIdByPath={pageIdByPath}
                    disabled={pending}
                    sensors={sensors}
                    onToggleVisible={handleToggleVisible}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onReorderChildren={handleReorderChildren}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {modalOpen && (
        <NavFormModal
          key={editingItem?.id ?? "new"}
          item={editingItem}
          groups={groups}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
