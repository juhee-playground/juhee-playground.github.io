import { useState } from 'react';

import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';

import { cn } from '@/utils/classNames';

interface IScreenshotModalProps {
  readonly isOpen: boolean;
  readonly src: string;
  readonly alt: string;
  readonly isDark: boolean;
  readonly onClose: () => void;
}

const PAPER_SX = {
  margin: 0,
  width: '100%',
  height: '100%',
  maxWidth: '100%',
  maxHeight: '100%',
  backgroundColor: 'transparent',
  backgroundImage: 'none',
  boxShadow: 'none',
  pointerEvents: 'none',
};

/** 원본 비율을 유지한 채 화면 안에서 가장 크게 보이도록 너비를 정한다. */
const getImageWidth = (ratio: number | null) =>
  ratio ? `min(calc(100vw - 32px), calc((100vh - 128px) * ${ratio}))` : undefined;

export const ScreenshotModal = ({ isOpen, src, alt, isDark, onClose }: IScreenshotModalProps) => {
  const [ratio, setRatio] = useState<number | null>(null);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth={false}
      transitionDuration={0}
      PaperProps={{ sx: PAPER_SX, 'aria-label': alt, 'aria-labelledby': undefined }}
      slotProps={{ backdrop: { sx: { backgroundColor: isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(24, 23, 23, 0.7)' } } }}
    >
      <div className='relative flex h-full w-full items-center justify-center px-4 py-16'>
        <img
          src={src}
          alt={alt}
          onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          style={{ width: getImageWidth(ratio) }}
          className='pointer-events-auto block h-auto max-h-full max-w-full object-contain'
        />
        <button
          type='button'
          aria-label='확대 이미지 닫기'
          onClick={onClose}
          className={cn(
            'pointer-events-auto absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border',
            'focus-visible:outline-2 focus-visible:outline-offset-2',
            isDark ? 'border-white/20 bg-[#181717] text-white' : 'border-black/15 bg-[#fafafa] text-[#181717]',
          )}
        >
          <CloseIcon fontSize='small' />
        </button>
      </div>
    </Dialog>
  );
};
