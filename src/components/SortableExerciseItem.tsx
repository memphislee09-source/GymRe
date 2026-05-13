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

  const translateOnlyTransform = transform
    ? {
        ...transform,
        scaleX: 1,
        scaleY: 1,
      }
    : transform;

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(translateOnlyTransform),
        transition,
        zIndex: isDragging ? 50 : undefined,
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
          className="absolute left-2 top-[1.35rem] z-20 flex h-9 w-9 -translate-y-1/2 select-none items-center justify-center text-[var(--app-accent)] cursor-grab transition-colors hover:text-[var(--app-accent-strong)] active:cursor-grabbing"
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
