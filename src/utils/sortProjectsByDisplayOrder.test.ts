import { sortProjectsByDisplayOrder } from './sortProjectsByDisplayOrder';

const project = (slug: string, companyId: string, resumeOrder: number | null) => ({
  slug,
  companyId,
  resumeOrder,
  period: '2024-01-01~',
});

describe('sortProjectsByDisplayOrder', () => {
  it('회사 order 순으로 묶고 회사 안에서는 resumeOrder 순으로 정렬한다', () => {
    const projects = [
      project('b-1', 'b', 1),
      project('a-2', 'a', 2),
      project('none', '', 1),
      project('a-1', 'a', 1),
      project('b-2', 'b', 2),
    ];
    const companies = [
      { id: 'b', order: 2 },
      { id: 'a', order: 1 },
    ];

    expect(sortProjectsByDisplayOrder(projects, companies).map(item => item.slug)).toEqual([
      'a-1',
      'a-2',
      'b-1',
      'b-2',
      'none',
    ]);
  });
});
