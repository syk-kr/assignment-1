import { pool } from "@/lib/db";
import type { LessonWithNames, Teacher } from "@/lib/types";
import type { RowDataPacket } from "mysql2";
import { ReportForm } from "./report-form";

export default async function NewReportPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;

  const [[lessons], [teachers]] = await Promise.all([
    pool.query<(LessonWithNames & RowDataPacket)[]>(
      `SELECT l.id, l.student_id, l.main_teacher_id,
              s.name AS student_name, t.name AS main_teacher_name
       FROM lessons l
       JOIN students s ON s.id = l.student_id
       JOIN teachers t ON t.id = l.main_teacher_id
       ORDER BY s.name`,
    ),
    pool.query<(Teacher & RowDataPacket)[]>(
      "SELECT id, name, phone, is_ontact FROM teachers ORDER BY name",
    ),
  ]);

  const normalizedTeachers: Teacher[] = teachers.map((t) => ({
    ...t,
    is_ontact: Boolean(t.is_ontact),
  }));

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-black">
      <div className="w-full max-w-lg">
        <h1 className="mb-6 text-2xl font-semibold text-black dark:text-zinc-50">
          보고서 작성
        </h1>
        {saved === "1" && (
          <p className="mb-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-400">
            저장되었습니다.
          </p>
        )}
        <ReportForm lessons={lessons} teachers={normalizedTeachers} />
      </div>
    </div>
  );
}
