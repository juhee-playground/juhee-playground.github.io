import { useState } from 'react';

import { cn } from '@/utils/classNames';

/** 증명사진 파일 경로. `public/resume/profile.jpg`에 이미지를 두면 됩니다. */
export const PRINT_PROFILE_PHOTO_SRC = '/resume/profile.jpg';

interface IPrintProfilePhotoProps {
  readonly className?: string;
}

export const PrintProfilePhoto = ({ className }: IPrintProfilePhotoProps) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn(
        'relative h-[96px] w-[72px] shrink-0 overflow-hidden border border-[#ccc] bg-[#f7f7f7]',
        className,
      )}
    >
      {!hasError ? (
        <img
          src={PRINT_PROFILE_PHOTO_SRC}
          alt='증명사진'
          className='h-full w-full object-cover object-top'
          onError={() => setHasError(true)}
        />
      ) : (
        <div className='flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center'>
          <span className='text-[9px] font-medium leading-tight text-[#888]'>증명사진</span>
          <span className='text-[8px] leading-tight text-[#aaa]'>resume/profile.jpg</span>
        </div>
      )}
    </div>
  );
};
