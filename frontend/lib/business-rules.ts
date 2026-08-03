import type { ReportWithContext } from "./types";

// 한 건의 보고서가 "주 선생님 작성"으로 인정되는지 판단한다.
// 필수 스키마에는 선생님 유형을 나타내는 별도 컬럼이 없다 (Teacher: is_ontact만 존재).
// 그래서 "주 선생님" 여부는 고정 속성이 아니라 lessons.main_teacher_id와의
// 관계로 그때그때 판단한다:
//   1) is_ontact = TRUE  → 온택트 선생님 → 무조건 0회
//   2) is_ontact = FALSE 이고 report.teacher_id === lesson.main_teacher_id → 주 선생님 → 1회
//   3) 그 외 (is_ontact = FALSE 이지만 그 수업의 주 선생님은 아님)      → 보충 선생님 → 0회
export function isMainTeacherReport(report: ReportWithContext): boolean {
  if (report.teacher_is_ontact) return false;
  return report.teacher_id === report.lesson_main_teacher_id;
}

// 수업 완료 횟수 = 주 선생님이 작성한 보고서 수 (수업 종류/lesson_type과는 무관).
export function countMainTeacherReports(reports: ReportWithContext[]): number {
  return reports.filter(isMainTeacherReport).length;
}
