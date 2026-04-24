"use client";

import React, { useState, useCallback, useMemo } from 'react';
import { 
  ChevronRight, Folder, File, Search, Plus, MoreVertical, 
  LayoutGrid, List, GripVertical, Settings, LayoutDashboard,
  FileChartColumn, Files
} from 'lucide-react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// DnD Kit Imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis, restrictToWindowEdges } from '@dnd-kit/modifiers';

// Project Imports
import { MenuRecord, MenuItem } from '@/types/menu';
import { INITIAL_MENU_RECORDS } from '@/data/menus';
import { buildMenuTree } from '@/utils/tree-utils';

// Helper for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Icon helper to render dynamically from strings
const IconRenderer = ({ name, className, size = 16 }: { name: string | null, className?: string, size?: number }) => {
  if (!name) return null;
  const LucideIcon = (Icons as any)[name];
  if (!LucideIcon) return <File size={size} className={className} />;
  return <LucideIcon size={size} className={className} />;
};

export default function TreeMenu() {
  const [flatData, setFlatData] = useState<MenuRecord[]>(INITIAL_MENU_RECORDS);
  const [search, setSearch] = useState('');
  const [openStates, setOpenStates] = useState<Record<number, boolean>>({
    2: true, // Default open "Projects"
  });

  // Transform flat records to tree structure for rendering
  const menuTree = useMemo(() => buildMenuTree(flatData), [flatData]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const toggleFolder = useCallback((id: number) => {
    setOpenStates(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeId = Number(active.id);
      const overId = Number(over.id);

      // Find the active item to get its parent_id
      const activeItem = flatData.find(item => item.id === activeId);
      if (!activeItem) return;

      const parentId = activeItem.parent_id;

      // Filter siblings (same parent)
      const siblings = flatData
        .filter(item => item.parent_id === parentId)
        .sort((a, b) => a.display_order - b.display_order);

      const oldIndex = siblings.findIndex(item => item.id === activeId);
      const newIndex = siblings.findIndex(item => item.id === overId);

      if (oldIndex !== -1 && newIndex !== -1) {
        const movedSiblings = arrayMove(siblings, oldIndex, newIndex);
        
        // Update display_order for all siblings in this group
        const updatedSiblings = movedSiblings.map((item, index) => ({
          ...item,
          display_order: index,
        }));

        // Merge back into flat data
        setFlatData(prev => {
          const updatedData = [...prev];
          updatedSiblings.forEach(updatedItem => {
            const idx = updatedData.findIndex(item => item.id === updatedItem.id);
            if (idx !== -1) {
              updatedData[idx] = updatedItem;
            }
          });
          return updatedData;
        });
      }
    }
  };

  return (
    <div className="flex flex-col h-full glass-light rounded-2xl border border-black/5 overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 border-b border-black/[0.03] flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800 tracking-tight">System Menus</h2>
        <div className="flex gap-1">
          <button className="p-1.5 hover:bg-black/5 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
            <Plus size={16} />
          </button>
          <button className="p-1.5 hover:bg-black/5 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
          <input
            type="text"
            placeholder="Search menus (code/label)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-100/50 border border-black/5 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-600 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Tree Content with DnD */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-2 space-y-0.5">
        <DndContext
          id="system-menu-dnd-context"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
        >
          {/* We need multiple contexts or handle reordering at each level */}
          {/* Root Level Sortable */}
          <SortableContext items={menuTree.map(i => i.id)} strategy={verticalListSortingStrategy}>
            {menuTree.map((item) => (
              <TreeItem 
                key={item.id} 
                item={item} 
                depth={0} 
                onToggle={toggleFolder} 
                openStates={openStates}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-black/[0.03] bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-pulse" />
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Menu Sync Active</span>
        </div>
        <span className="text-[10px] text-slate-300 font-mono">{flatData.length} Records</span>
      </div>
    </div>
  );
}

interface TreeItemProps {
  item: MenuItem;
  depth: number;
  onToggle: (id: number) => void;
  openStates: Record<number, boolean>;
}

function TreeItem({ item, depth, onToggle, openStates }: TreeItemProps) {
  const isOpen = !!openStates[item.id];
  const isFolder = item.path === null;
  const hasChildren = item.children && item.children.length > 0;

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
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="select-none outline-none">
      <motion.div
        whileHover={{ x: 2 }}
        className={cn(
          "flex items-center gap-2 px-2 py-1.5 rounded-xl cursor-pointer group transition-all",
          "hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-transparent",
          isOpen && isFolder && "text-emerald-600 font-bold",
          isDragging && "shadow-xl shadow-slate-200/50 bg-white ring-1 ring-slate-100 border-slate-100"
        )}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
      >
        {/* Drag Handle */}
        <div 
          {...attributes} 
          {...listeners}
          className="p-1 hover:bg-black/5 rounded-md cursor-grab active:cursor-grabbing text-slate-200 group-hover:text-slate-400 transition-colors"
        >
          <GripVertical size={14} />
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0" onClick={() => isFolder && onToggle(item.id)}>
          {isFolder ? (
            <motion.div
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <ChevronRight size={14} className="opacity-40" />
            </motion.div>
          ) : (
            <div className="w-3.5" />
          )}
          
          <IconRenderer 
            name={item.icon} 
            className={cn("transition-colors", isOpen && isFolder ? "text-emerald-500" : "text-slate-400")} 
          />
          
          <span className="text-sm font-semibold tracking-tight truncate">
            {item.label}
          </span>
          
          {item.required_role && (
            <span className="text-[8px] bg-slate-100 text-slate-400 px-1 py-0.5 rounded ml-1 uppercase font-bold">
              {item.required_role.replace('ROLE_', '')}
            </span>
          )}
        </div>

        <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-1 text-[10px] text-slate-300 font-mono font-bold">
          {item.display_order}
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {isFolder && isOpen && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <SortableContext items={item.children!.map(i => i.id)} strategy={verticalListSortingStrategy}>
              {item.children!.map((child) => (
                <TreeItem 
                  key={child.id} 
                  item={child} 
                  depth={depth + 1} 
                  onToggle={onToggle} 
                  openStates={openStates}
                />
              ))}
            </SortableContext>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
