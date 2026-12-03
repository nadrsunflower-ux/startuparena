'use client';

import Frame, { Hl } from './Frame';

type Props = {
  title: React.ReactNode;
  accent?: React.ReactNode;
  footnote?: React.ReactNode;
  /** 제목 오른쪽 (시연 컨트롤) */
  aside?: React.ReactNode;
  compact?: boolean;
  children: React.ReactNode;
};

/** 시연 슬라이드 틀: 한 줄 제목 + 넓은 본문 */
export default function SlideFrame({ title, accent, footnote, aside, children }: Props) {
  return (
    <Frame
      chapter="product"
      size="md"
      title={
        <>
          {title} {accent && <Hl>{accent}</Hl>}
        </>
      }
      aside={aside}
      source={footnote}
    >
      {children}
    </Frame>
  );
}
