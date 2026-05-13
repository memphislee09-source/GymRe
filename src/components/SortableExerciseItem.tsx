import React from 'react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import clsx from 'clsx';

interface SortableExerciseItemProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  dragAriaLabel: string;
}

export const SortableExerciseItem: React.FC<SortableExerciseItemProps> = ({
  id,
  children,
  className,
  disabled = false,
  dragAriaLabel,
}) => {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={clsx(className, isDragging && 'opacity-80')}
    >
      {!disabled && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          onClick={(event) => event.stopPropagation()}
          draggable={false}
          className="absolute left-2 top-4 z-10 flex h-8 w-8 select-none items-center justify-center rounded-full text-slate-400 cursor-grab transition-colors hover:text-slate-700 active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          aria-label={dragAriaLabel}
        >
          <GripVertical size={18} />
        </button>
      )}
      {children}
    </div>
  );
};
