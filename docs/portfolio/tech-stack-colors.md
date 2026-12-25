# 기술 스택 색상 분류 및 관리 정책

## 1. 최종 분류

Notion 색상 이름을 기준으로 기술의 역할별 색상을 통일한다. 브랜드 고유 색상은 사용하지 않는다.

| 분류 | 색상 | 기술 스택 |
|---|---|---|
| 개발 언어 | yellow | JavaScript, TypeScript, PHP |
| 프레임워크·런타임 | green | React, Next.js, Vue.js, Node.js, Electron, NestJS |
| 상태·캐시 관리 | brown | Zustand, Vuex, TanStack Query |
| 스타일링 | pink | Tailwind CSS, SCSS |
| 데이터 시각화 | blue | D3.js, Highcharts |
| 테스트·품질 관리 | purple | React Testing Library, Storybook |
| 빌드·인프라 | orange | Vite, AWS, GitHub Actions |
| API·통신·자동화 | red | SSE, Notion API, Google Sheets API, Google Maps API, Slack Webhook, Zapier |
| 데이터베이스 | gray | MySQL |

총 28개 기술, 9개 분류.

## 2. TypeScript Constant 예시

분류별 색상과 기술 목록을 단일 데이터 원본으로 관리한다. 기술별 색상 매핑은 이 원본에서 파생한다.

```ts
export const TECH_STACK_GROUPS = {
  language: {
    label: '개발 언어',
    color: 'yellow',
    stacks: ['JavaScript', 'TypeScript', 'PHP'],
  },
  framework: {
    label: '프레임워크·런타임',
    color: 'green',
    stacks: ['React', 'Next.js', 'Vue.js', 'Node.js', 'Electron', 'NestJS'],
  },
  stateManagement: {
    label: '상태·캐시 관리',
    color: 'brown',
    stacks: ['Zustand', 'Vuex', 'TanStack Query'],
  },
  styling: {
    label: '스타일링',
    color: 'pink',
    stacks: ['Tailwind CSS', 'SCSS'],
  },
  visualization: {
    label: '데이터 시각화',
    color: 'blue',
    stacks: ['D3.js', 'Highcharts'],
  },
  testing: {
    label: '테스트·품질 관리',
    color: 'purple',
    stacks: ['React Testing Library', 'Storybook'],
  },
  infrastructure: {
    label: '빌드·인프라',
    color: 'orange',
    stacks: ['Vite', 'AWS', 'GitHub Actions'],
  },
  integration: {
    label: 'API·통신·자동화',
    color: 'red',
    stacks: [
      'SSE',
      'Notion API',
      'Google Sheets API',
      'Google Maps API',
      'Slack Webhook',
      'Zapier',
    ],
  },
  database: {
    label: '데이터베이스',
    color: 'gray',
    stacks: ['MySQL'],
  },
} as const;

type TechStackGroup = (typeof TECH_STACK_GROUPS)[keyof typeof TECH_STACK_GROUPS];
export type TechStack = TechStackGroup['stacks'][number];
export type TechStackColor = TechStackGroup['color'];

const groups = Object.values(TECH_STACK_GROUPS);

export const TECH_STACK_COLORS: ReadonlyMap<string, TechStackColor> = new Map(
  groups.flatMap(({ stacks, color }) =>
    stacks.map((stack) => [stack, color] as const),
  ),
);

export const getTechStackColor = (stack: string): TechStackColor =>
  TECH_STACK_COLORS.get(stack) ?? 'gray';
```

## 3. 관리 정책

- 기술 추가 및 색상 변경은 `TECH_STACK_GROUPS`에서만 수행한다.
- 등록되지 않은 기술은 회색으로 표시한다. 원본 데이터를 삭제하거나 숨기지 않는다.
- Notion API와 GitHub Actions는 별도 기술로 유지한다. GitHub API는 이번 확정 목록에 포함하지 않는다.
- EC2, RDS 등은 이력서 표시 시 AWS로 통합할 수 있으나 상세 경력의 실제 사용 정보는 보존한다.
- 이력서 표시용 기술과 실제 사용 기술을 구분한다.
- 색상 토큰과 실제 CSS 스타일은 분리하고 기존 라이트·다크 테마를 활용한다.

## 4. 적용 전 확인 사항

- 기존 기술 상수, Notion 데이터 매핑, 태그 컴포넌트 및 스타일 토큰을 확인한다.
- 기존 기술명과 표준 기술명 간 불일치가 있으면 데이터 호환성을 먼저 검토한다.
- 기존 프로젝트의 기술 데이터 및 선택·필터 기능을 유지한다.
- 미등록 기술의 fallback, 등록 기술의 색상 매핑, 인쇄 및 라이트·다크 테마를 검증한다.

이 문서의 상수 구조는 제안이며 실제 저장소의 파일 경로와 타입은 확인하지 않았다. 기존 구조에 맞춰 적용하고 불필요한 중복 상수를 만들지 않는다.
