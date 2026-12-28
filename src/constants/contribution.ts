export const CONTRIBUTION_CRITERIA = [
  {
    key: 'decisionMaking',
    label: '의사결정 및 설계',
    description: '기술 스택 선정, 아키텍처·데이터 구조 설계, 구현 방향 결정',
  },
  {
    key: 'implementation',
    label: '기능 구현 및 기술적 기여',
    description: '핵심 기능과 복잡한 UI 구현, 상태·데이터 처리, 성능 개선과 문제 해결',
  },
  {
    key: 'ownership',
    label: '주도성 및 책임 범위',
    description: '요구사항 분석부터 완성까지 책임, 기술 이슈 대응, 운영·유지보수',
  },
  {
    key: 'participation',
    label: '참여 범위 및 지속성',
    description: '초기 개발·기능 확장·유지보수 중 참여 단계와 관여 기간',
  },
] as const;
