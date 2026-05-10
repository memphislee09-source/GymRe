import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useBackButton } from '../hooks/useBackButton';

interface ExerciseGifModalProps {
  isOpen: boolean;
  exerciseName: string;
  gifPath: string;
  onClose: () => void;
}

export const ExerciseGifModal: React.FC<ExerciseGifModalProps> = ({
  isOpen,
  exerciseName,
  gifPath,
  onClose,
}) => {
  const { t, i18n } = useTranslation();

  useBackButton(() => {
    if (isOpen) onClose();
  }, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">
              {t('exercise.preview')}
            </p>
            <h3 className="text-lg font-bold text-slate-900">{exerciseName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>
        <div className="bg-slate-950">
          <img
            src={gifPath}
            alt={i18n.language.startsWith('zh') ? exerciseName : `${exerciseName} GIF`}
            className="mx-auto h-auto w-full max-h-[70vh] object-contain"
          />
        </div>
      </div>
    </div>
  );
};

interface ExerciseGifButtonProps {
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export const ExerciseGifButton: React.FC<ExerciseGifButtonProps> = ({ onClick, className, disabled }) => {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      disabled={disabled}
      className={clsx(
        'inline-flex h-8 w-8 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-600 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40',
        className,
      )}
      aria-label={t('exercise.playGif')}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M8 5v14l11-7z" />
      </svg>
    </button>
  );
};
