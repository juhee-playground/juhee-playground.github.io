import { useTheme } from '@mui/material/styles';

import ProfileInfo from '@/data/DB_profileInfo.json';
import usePrintMode from '@/hooks/usePrintMode';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

import { PrintProfilePhoto } from './PrintProfilePhoto';
import ProfileInfoBox from './ProfileInfoBox';

const contactInfo = ProfileInfo.find(item => item.title === 'CONTACT');
const SCREEN_ASIDE_ORDER = ['EDUCATION', 'CERTIFICATION', 'HOBBY', 'SPECIALTY'] as const;
const screenAsideInfos = SCREEN_ASIDE_ORDER.flatMap(title =>
  ProfileInfo.filter(item => item.title === title),
);

const LeftInfoPanel = () => {
  const { mode, isPrintMode } = usePrintMode();
  const { pointColor, showPrintPhoto } = useSettings();
  const theme = useTheme();
  const themeMode = theme.palette.mode;

  return (
    <aside
      id='profileInfo'
      className={cn(
        'flex shrink-0 flex-col items-center justify-start border-r',
        isPrintMode
          ? 'h-auto min-h-0 w-full flex-none border-r-0 px-0 py-0'
          : 'min-h-0 w-full flex-none border-r-0 border-b px-4 py-5 md:min-h-screen md:w-auto md:flex-[0_0_30%] md:border-r md:border-b-0 md:px-3 md:py-6 md:pb-[18px]',
        themeMode === 'light'
          ? 'bg-white text-[#181717] border-black/[0.07]'
          : 'bg-[#111111] text-white border-white/[0.07]',
        isPrintMode && mode === 'print' && 'bg-white text-black border-[#ddd]',
      )}
    >
      {isPrintMode ? (
        <div
          className={cn(
            'mb-1 mt-2 flex w-full items-start gap-5 pt-1',
            mode === 'print' && `profile__box--${mode}`,
          )}
        >
          <section className='flex min-w-0 flex-1 flex-col gap-2.5'>
            <div>
              <h1 className='m-0 text-[24px] font-semibold leading-none tracking-tight text-[#181717]'>
                <span style={{ color: pointColor.hex }}>Baek</span> Juhee
              </h1>
              <p className='m-0 mt-1.5 text-[12px] leading-none text-[#666]'>Frontend Developer</p>
            </div>
            {contactInfo && (
              <div className='contact max-w-[420px]'>
                <ProfileInfoBox info={contactInfo} compact plain />
              </div>
            )}
          </section>
          {showPrintPhoto ? <PrintProfilePhoto className='mt-0.5' /> : null}
        </div>
      ) : (
        <>
        <div className='flex w-full flex-col gap-4 md:hidden'>
          <div>
            <h1 className='m-0 text-[24px] font-semibold leading-none tracking-tight'>
              <span style={{ color: pointColor.hex }}>Baek</span> Juhee
            </h1>
            <p
              className={cn(
                'm-0 mt-1.5 text-[12px] leading-none',
                themeMode === 'light' ? 'text-[#666]' : 'text-white/60',
              )}
            >
              Frontend Developer
            </p>
          </div>
          {contactInfo && (
            <div className='contact w-full'>
              <ProfileInfoBox info={contactInfo} compact plain />
            </div>
          )}
          <div className='grid grid-cols-2 gap-x-4 gap-y-3'>
            {screenAsideInfos.map(info => (
              <ProfileInfoBox key={info.title} info={info} compact />
            ))}
          </div>
        </div>
        <div className='hidden w-full flex-col items-center gap-3 md:flex'>
          <section className='my-1 flex w-[80%] flex-col justify-center'>
            <header
              className={cn(
                'mt-1 flex flex-col items-center gap-3 text-center',
                themeMode === 'light' ? 'text-[#181717]' : 'text-white',
                '[&_h2]:m-0 [&_h2]:text-[24px] [&_h2]:leading-none',
              )}
            >
              <h2 style={{ color: pointColor.hex }} className='pixel-font m-0'>
                BAEK
              </h2>
              <h2 className='pixel-font m-0'>JU HEE</h2>
              <p className='m-0 text-xs leading-none'>Front Developer</p>
            </header>
            <div className='name-lane' aria-hidden='true'>
              <span className='name-walker'>
                <span className='name-dribble'>
                  <svg width='34' height='28' viewBox='0 0 34 28' fill='none'>
                    <rect x='1' y='16' width='7' height='2' fill='#2f7d32' />
                    <rect x='7' y='13' width='14' height='7' fill='#43a047' />
                    <rect x='18' y='6' width='3' height='10' fill='#43a047' />
                    <rect x='18' y='3' width='9' height='4' fill='#43a047' />
                    <rect x='24' y='4' width='2' height='2' fill='#111' />
                    <rect x='9' y='20' width='2' height='6' fill='#2f7d32' />
                    <rect x='16' y='20' width='2' height='6' fill='#2f7d32' />
                  </svg>
                  <span className='name-dribble-ball' />
                </span>
              </span>
            </div>
          </section>
          {contactInfo && (
            <section className='contact my-1 flex w-[80%] flex-col justify-center'>
              <ProfileInfoBox info={contactInfo} />
            </section>
          )}
          <section className='aside my-1 flex w-[80%] flex-col gap-2.5'>
            {screenAsideInfos.map(info => (
              <ProfileInfoBox key={info.title} info={info} />
            ))}
          </section>
        </div>
        </>
      )}
    </aside>
  );
};

export default LeftInfoPanel;
