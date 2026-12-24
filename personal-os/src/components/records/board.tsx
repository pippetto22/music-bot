"use client";

import { DndContext, DragOverlay, KeyboardSensor, type KeyboardCoordinateGetter, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/display";
import type { Option } from "@/core/types";
import { cn } from "@/lib/utils";

interface BoardProps<T> {
  columns: Option[];
  items: T[];
  columnOf: (item: T) => string;
  titleOf: (item: T) => string;
  onMove: (item: T, column: string) => void;
  children: (item: T) => React.ReactNode;
}

/** An arrow key moves a card one whole column, not a few pixels. */
const nextColumn: KeyboardCoordinateGetter = (event, { currentCoordinates, context: { collisionRect, droppableRects } }) => {
  if ((event.code !== "ArrowLeft" && event.code !== "ArrowRight") || !collisionRect) return;
  event.preventDefault();
  const center = collisionRect.left + collisionRect.width / 2;
  const columns = [...droppableRects.values()].map((r) => ({ left: r.left, center: r.left + r.width / 2 })).toSorted((a, b) => a.center - b.center);
  const target = event.code === "ArrowRight" ? columns.find((c) => c.center > center + 20) : columns.findLast((c) => c.center < center - 20);
  return target && { ...currentCoordinates, x: currentCoordinates.x + target.center - center };
};

/** Drag with a mouse, a long press or the keyboard (Space, arrows, Space). */
export function Board<T extends { id: string }>({ columns, items, columnOf, titleOf, onMove, children }: BoardProps<T>) {
  const [dragging, setDragging] = useState<T | null>(null);
  const id = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: nextColumn }),
  );
  const find = (itemId: string | number) => items.find((i) => i.id === itemId);
  const label = (column: string | number) => columns.find((c) => c.value === column)?.label ?? "";
  return (
    <DndContext id={id} sensors={sensors}
      accessibility={{ announcements: {
        onDragStart: ({ active }) => `Picked up ${titleOf(find(active.id)!)}.`,
        onDragOver: ({ over }) => (over ? `Over ${label(over.id)}.` : undefined),
        onDragEnd: ({ over }) => (over ? `Moved to ${label(over.id)}.` : "Put back."),
        onDragCancel: () => "Put back.",
      } }}
      onDragStart={({ active }) => setDragging(find(active.id) ?? null)}
      onDragCancel={() => setDragging(null)}
      onDragEnd={({ active, over }) => {
        const item = find(active.id);
        if (item && over && columnOf(item) !== over.id) onMove(item, String(over.id));
        setDragging(null);
      }}>
      <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:px-0">
        {columns.map((column) => <Column key={column.value} column={column} items={items.filter((i) => columnOf(i) === column.value)}>{children}</Column>)}
      </div>
      <DragOverlay dropAnimation={null}>{dragging && <div className="cursor-grabbing rounded-lg border border-line-strong bg-raised p-3 shadow-xl">{children(dragging)}</div>}</DragOverlay>
    </DndContext>
  );
}

function Column<T extends { id: string }>({ column, items, children }: { column: Option; items: T[]; children: (item: T) => React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.value });
  return (
    <section ref={setNodeRef} aria-label={column.label} className={cn("flex min-h-40 w-64 min-w-60 flex-1 snap-start flex-col rounded-xl border border-transparent bg-hover/40 p-2 transition-colors", isOver && "border-line-strong bg-hover")}>
      <h3 className="mb-2 flex items-center gap-2 px-1"><Badge tone={column.tone}>{column.label}</Badge><span className="tabular text-ui text-ink-3">{items.length}</span></h3>
      <div className="space-y-2">{items.map((item) => <Draggable key={item.id} id={item.id}>{children(item)}</Draggable>)}</div>
    </section>
  );
}

function Draggable({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id });
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} role="group" aria-roledescription="draggable card" className={cn("cursor-grab touch-manipulation rounded-lg border bg-surface p-3 select-none", isDragging && "opacity-40")}>
      {children}
    </div>
  );
}
