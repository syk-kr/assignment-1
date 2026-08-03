# 강쌤과외 개발자 과제 — 수업 보고서 MVP

선생님이 수업 보고서를 작성하고, 학생이 자신의 보고서와 수업 완료 횟수를 조회하는 최소 기능 MVP입니다.

```
/project
  /frontend   — Next.js (App Router) + React + TypeScript + Tailwind
  /db         — MySQL DDL(schema.sql), 샘플 데이터(seed.sql)
  README.md
```

## 실행 방법

1. 로컬에 MySQL이 실행 중이어야 합니다.
2. 스키마와 샘플 데이터 적재:
   ```bash
   mysql -u root -p < db/schema.sql
   mysql -u root -p < db/seed.sql
   ```
3. `frontend/.env.local` 생성 (`frontend/.env.local.example` 참고):
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=<본인의 MySQL root 비밀번호>
   DB_NAME=kangsam_project
   ```
4. 의존성 설치 및 실행:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. `http://localhost:3000` 접속 → "선생님 - 보고서 작성" 또는 "학생 - 보고서 조회" 이동.

## 테이블 구조

| 테이블 | 컬럼 | 설명 |
|---|---|---|
| `teachers` | id, name, phone, is_ontact | `is_ontact = TRUE`면 온택트 선생님, 그 외(`FALSE`)는 특정 수업의 `main_teacher_id`인지 여부로 주/보충 선생님 구분 |
| `students` | id, name, phone | |
| `lessons` | id, student_id, main_teacher_id | `main_teacher_id`가 그 수업에 지정된 주 선생님 |
| `reports` | id, lesson_id, teacher_id, lesson_type, started_at, ended_at, report_content, homework_content | `teacher_id`는 주/보충/온택트 선생님 상관없이 어떤 선생님이든 작성 가능 |

DDL 전문: `db/schema.sql`. 시드 데이터: `db/seed.sql`.

시드 데이터 기준 기대값: 학생 **김민준**의 누적 수업 완료 횟수 = **2**, **이서연** = **1**, **박도윤** = **0**.

## 페이지

- `/reports/new` — 보고서 작성. 수업을 선택하면 그 수업의 주 선생님으로 작성 선생님이 자동 지정되고, 다른 선생님(보충/온택트)으로 변경할 수 있습니다.
- `/students` — 학생을 선택하면 보고서 목록과 누적 완료 횟수를 조회합니다.

## 수업 완료 횟수 계산 방식

`frontend/lib/business-rules.ts`의 `isMainTeacherReport` / `countMainTeacherReports`:

```ts
function isMainTeacherReport(report) {
  if (report.teacher_is_ontact) return false;               // 온택트는 항상 0회
  return report.teacher_id === report.lesson_main_teacher_id; // 주 선생님이면 1회, 아니면(보충 선생님) 0회
}
```

1. `teacher.is_ontact = TRUE` → 온택트 선생님 → **+0**
2. `is_ontact = FALSE`이고 `report.teacher_id === lesson.main_teacher_id` → 그 수업의 주 선생님 → **+1**
3. 그 외 (`is_ontact = FALSE`이지만 그 수업의 주 선생님은 아님) → 보충 선생님 → **+0**

학생의 수업 완료 횟수는 위 조건 2에 해당하는 건수를 센 값입니다. 수업 종류(`lesson_type`, 정규/보강/온택트)는 완료 횟수 계산과 무관하며, '작성한 선생님이 그 수업의 주 선생님인가'만 기준입니다.

## 그 외
시간 제약 및 요구사항 구현(보고서 등록, 조회, 수업 완료 횟수)에 있어 필수 사항이 아니라고 판단하여 생략했습니다.

- 로그인/인증
- 보충 선생님-수업 다대다 관계 별도 테이블

## 개선 방향 (시간이 더 있다면)

- 한 학생이 여러 수업을 듣고 있는 경우, 완료 횟수를 수업별로 구분
- 보충 선생님 배정을 별도 테이블로 분리해 관리 + 선생님 유형에 따라 수업 종류 기본값을 미리 채워주는 정합성 보조
- 학생/선생님 인증 추가하여 자신의 보고서만 조회 가능하도록 접근 제어
- 보고서 저장 실패/검증 에러를 폼 인라인에 표시