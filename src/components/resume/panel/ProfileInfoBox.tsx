import { ContactRevealButton, SecretText } from '@/components/common/SecretText';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

interface IContactProperties {
  [key: string]: string | undefined;
  email: string | undefined;
  github: string | undefined;
  portfolio: string | undefined;
}

type THeadingTone = 'point' | 'muted';

interface INavProfileProps {
  info: INavInfoItems;
  compact?: boolean;
  /** 인쇄 헤더용: CONTACT 제목/구분선 없이 항목만 */
  plain?: boolean;
  headingTone?: THeadingTone;
}

const ProfileInfoBox = ({
  info,
  compact = false,
  plain = false,
  headingTone = 'point',
}: INavProfileProps) => {
  const { pointColor } = useSettings();
  const lang = 'ko';
  const isMutedHeading = headingTone === 'muted';

  const contactInfo: IContactProperties = {
    email: import.meta.env.VITE_APP_EMAIL,
    github: import.meta.env.VITE_APP_GITHUB,
    portfolio: import.meta.env.VITE_APP_PORTFOLIO,
  };

  const isContact = info.title === 'CONTACT';
  const headingIcon = <i className='pixel-icon-common' aria-hidden='true' />;

  return (
    <div className={cn('flex w-full flex-col', compact ? 'gap-1' : 'gap-2.5')}>
      {!plain && (
        <>
          <div className='flex items-center'>
            {!compact && (isContact ? <ContactRevealButton>{headingIcon}</ContactRevealButton> : headingIcon)}
            <h4
              style={isMutedHeading ? undefined : { color: pointColor.hex }}
              className={cn(
                'm-0 px-1 leading-4',
                compact ? 'text-[10px] font-semibold tracking-[0.14em] uppercase' : 'pixel-font text-[11px]',
                isMutedHeading && 'text-[#8a8a8a]',
              )}
            >
              {info.title}
            </h4>
          </div>
          <hr className={cn('m-0 w-full', compact && 'border-[#ddd]')} />
        </>
      )}

      {info.isSubTitle && info.subTitle && (
        <div className='flex w-full'>
          <dl className={cn('m-0 flex w-full list-none flex-col p-0', compact ? 'gap-0.5' : 'gap-2.5')}>
            {info.subTitle.map((item: ISubTitleItem, index: number) => {
              const key = item.value;
              return (
                <div
                  className={cn(
                    'leading-4',
                    compact
                      ? 'grid grid-cols-[52px_1fr] items-baseline gap-x-2'
                      : 'flex flex-col gap-px',
                  )}
                  key={`profile_subTitle_${index}`}
                >
                  <dt className={cn('m-0 font-semibold', compact ? 'text-[10px] text-[#666]' : 'text-[12px]')}>
                    {item.subTitle}
                  </dt>
                  <dd className={cn('m-0 wrap-break-word font-normal', compact ? 'text-[11px]' : 'text-[11px]')}>
                    {key === 'email' ? (
                      <SecretText value={contactInfo[key]} />
                    ) : key === 'github' || key === 'portfolio' ? (
                      <a href={contactInfo[key]} className='text-inherit underline' color='inherit'>
                        {contactInfo[key]}
                      </a>
                    ) : (
                      contactInfo[key]
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}

      {info.isBasic && info.basic && (
        <div className='flex w-full'>
          <ul className='m-0 flex w-full list-none flex-col gap-1 p-0'>
            {info.basic.map((item: IMultilangText, index: number) => (
              <li className='min-w-0 leading-4' key={`profile_basic_${index}`}>
                <span className='m-0 block whitespace-pre-line break-keep text-[11px] font-normal leading-relaxed wrap-break-word'>
                  {item[lang]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {info.isSpaceBetween && info.spaceBetween && (
        <div className='flex w-full'>
          <ul className={cn('m-0 flex w-full list-none flex-col p-0', compact ? 'gap-0.5' : 'gap-1')}>
            {info.spaceBetween.map((item: IDateItem, index: number) => (
              <li className='flex flex-row justify-between leading-4' key={`spaceBetween_${index}`}>
                <span className='m-0 wrap-break-word text-[11px] font-normal'>{item.text[lang]}</span>
                <span className='text-[11px]'>{item.date}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProfileInfoBox;
