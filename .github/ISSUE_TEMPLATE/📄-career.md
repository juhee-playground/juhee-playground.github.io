---
name: "📄 Career"
about: 경력기술서(/career) 페이지 · PDF 인쇄
title: "[Feat] 경력기술서 페이지 (/career)"
labels: enhancement
assignees: ""
---

## Goal

지원처에서 요구하는 **경력기술서 PDF**를 `/career`에서 만들고 인쇄한다.  
이력서(`/resume`)는 짧은 제출용으로 유지하고, 상세 본문은 기존 Notion `details`를 쓴다. **새 properties는 만들지 않는다.**

## Scope (1차)

- 경로: `/career` (`/carrer` 아님)
- 상단 필터로 회사·프로젝트 선택 후 본문 구성
- 프로젝트 본문: `details`만 나열 (긴 문서형)
- 인쇄 → 브라우저 PDF 저장
- resume의 필터·프로젝트 선택 UI/로직 재사용 가능하면 재사용

## Out of scope (1차)

- Notion에 새 property 추가
- Problem / Impact / 키워드 칩까지 career 본문에 중복 노출
- resume와 선택 상태를 처음부터 분리 (필요해지면 이후)

## TODO

- [ ] `/career` 라우트·페이지 추가
- [ ] 상단 회사/프로젝트 필터·선택 UI
- [ ] 선택 프로젝트의 `details` 본문 렌더
- [ ] 인쇄 전용 레이아웃 + PDF 저장 플로우
- [ ] 헤더/네비에 Career 진입점 (필요 시)
- [ ] Notion `details` 비어 있는 프로젝트 확인·채우기

## Notes

- resume: `keyContributions` 중심의 짧은 불릿
- career: `details` 중심의 상세 서술
- 선택 상태는 1차에서 resume와 공유해도 됨
