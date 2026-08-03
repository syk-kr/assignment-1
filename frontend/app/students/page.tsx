import { pool } from "@/lib/db";
import { countMainTeacherReports } from "@/lib/business-rules";
import type { ReportWithContext, Student } from "@/lib/types";
import type { RowDataPacket } from "mysql2";
import { Select } from "@/components/select";

function formatDateTime(value: string) {
  return new Date(value.replace(" ", "T")).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ studentId?: string }>;
}) {
  const { studentId } = await searchParams;

  const [students] = await pool.query<(Student & RowDataPacket)[]>(
    "SELECT id, name, phone FROM students ORDER BY name",
  );

  let reports: ReportWithContext[] = [];
  if (studentId) {
    const [rows] = await pool.query<(ReportWithContext & RowDataPacket)[]>(
      `SELECT r.id, r.lesson_id, r.teacher_id, r.lesson_type, r.started_at, r.ended_at,
              r.report_content, r.homework_content,
              t.name AS teacher_name, t.is_ontact AS teacher_is_ontact,
              l.main_teacher_id AS lesson_main_teacher_id
       FROM reports r
       JOIN teachers t ON t.id = r.teacher_id
       JOIN lessons l ON l.id = r.lesson_id
       WHERE l.student_id = ?
       ORDER BY r.started_at DESC`,
      [studentId],
    );
    reports = rows.map((r) => ({ ...r, teacher_is_ontact: Boolean(r.teacher_is_ontact) }));
  }

  const completedCount = countMainTeacherReports(reports);

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-black">
      <div className="w-full max-w-2xl">
        <h1 className="mb-6 text-2xl font-semibold text-black dark:text-zinc-50">
          보고서 조회
        </h1>

        <form method="get" className="mb-8 flex gap-3">
          <Select
            name="studentId"
            defaultValue={studentId ?? ""}
            wrapperClassName="flex-1"
          >
            <option value="" disabled>
              학생을 선택하세요
            </option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <button
            type="submit"
            className="h-11 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            조회
          </button>
        </form>

        {studentId && (
          <>
            <p className="mb-6 rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-400">
              누적 수업 완료 횟수: {completedCount}회
            </p>

            <ul className="flex flex-col gap-3">
              {reports.map((r) => (
                <li
                  key={r.id}
                  className="rounded-lg border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950"
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {r.lesson_type}
                    </span>
                    <span>
                      {r.teacher_name}
                      {r.teacher_is_ontact ? " (온택트)" : ""}
                    </span>
                    <span>
                      {formatDateTime(r.started_at)} ~{" "}
                      {formatDateTime(r.ended_at)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-black dark:text-zinc-50">
                    {r.report_content}
                  </p>
                  {r.homework_content && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-500 dark:text-zinc-400">
                      숙제: {r.homework_content}
                    </p>
                  )}
                </li>
              ))}
              {reports.length === 0 && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  아직 보고서가 없습니다.
                </p>
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
