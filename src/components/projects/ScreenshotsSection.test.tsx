import { fireEvent, render, screen, waitForElementToBeRemoved } from '@testing-library/react';

import { ScreenshotsSection } from './ScreenshotsSection';

const createItems = (count: number): TScreenshot[] =>
  Array.from({ length: count }, (_, index) => ({ src: `/assets/${index}.png`, name: `${index}.png` }));

const renderSection = (count: number) =>
  render(<ScreenshotsSection items={createItems(count)} projectName='Tindlo' isDark={false} />);

const waitForClose = () => waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

describe('ScreenshotsSection', () => {
  it('이미지가 없으면 아무것도 렌더링하지 않는다', () => {
    const { container } = renderSection(0);

    expect(container).toBeEmptyDOMElement();
  });

  it('이미지가 1개면 썸네일을 표시하지 않는다', () => {
    renderSection(1);

    expect(screen.getByAltText('Tindlo 화면 1')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: '스크린샷 목록' })).not.toBeInTheDocument();
  });

  it('썸네일을 누르면 대표 이미지가 바뀐다', () => {
    renderSection(3);
    const thumbnail = screen.getByRole('button', { name: 'Tindlo 화면 2 보기' });

    fireEvent.click(thumbnail);

    expect(screen.getByAltText('Tindlo 화면 2')).toHaveAttribute('src', '/assets/1.png');
    expect(thumbnail).toHaveAttribute('aria-pressed', 'true');
  });

  it('대표 이미지를 누르면 모달이 열리고 닫기 버튼으로 닫힌다', async () => {
    renderSection(2);
    fireEvent.click(screen.getByRole('button', { name: 'Tindlo 화면 1 확대' }));

    expect(screen.getByRole('dialog', { name: 'Tindlo 화면 1' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '확대 이미지 닫기' }));
    await waitForClose();
  });

  it('ESC와 배경 클릭으로 모달을 닫는다', async () => {
    renderSection(1);
    const trigger = screen.getByRole('button', { name: 'Tindlo 화면 1 확대' });

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    await waitForClose();

    fireEvent.click(trigger);
    const backdrop = screen.getByRole('dialog').parentElement as HTMLElement;
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    await waitForClose();
  });

  it('key가 바뀌면 첫 이미지로 돌아간다', () => {
    const items = createItems(2);
    const { rerender } = render(<ScreenshotsSection key='a' items={items} projectName='A' isDark={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'A 화면 2 보기' }));

    rerender(<ScreenshotsSection key='b' items={items} projectName='B' isDark={false} />);

    expect(screen.getByAltText('B 화면 1')).toBeInTheDocument();
  });
});
