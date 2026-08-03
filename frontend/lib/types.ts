export type LessonType = "정규" | "보강" | "온택트";

export interface Teacher {
  id: number;
  name: string;
  phone: string;
  is_ontact: boolean;
}

export interface Student {
  id: number;
  name: string;
  phone: string;
}

export interface Lesson {
  id: number;
  student_id: number;
  main_teacher_id: number;
}

// 수업 select 드롭다운 표시용으로 학생/주 선생님 이름을 조인한 형태
export interface LessonWithNames extends Lesson {
  student_name: string;
  main_teacher_name: string;
}

export interface Report {
  id: number;
  lesson_id: number;
  teacher_id: number;
  lesson_type: LessonType;
  started_at: string;
  ended_at: string;
  report_content: string;
  homework_content: string | null;
}

// 학생 보고서 목록 + 완료 횟수 계산에 필요한 필드를 조인한 형태
export interface ReportWithContext extends Report {
  teacher_name: string;
  teacher_is_ontact: boolean;
  lesson_main_teacher_id: number;
}
