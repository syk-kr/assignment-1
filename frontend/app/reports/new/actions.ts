"use server";

import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import type { LessonType } from "@/lib/types";

const LESSON_TYPES: LessonType[] = ["정규", "보강", "온택트"];

export async function createReport(formData: FormData) {
  const lessonId = formData.get("lessonId");
  const teacherId = formData.get("teacherId");
  const lessonType = formData.get("lessonType");
  const startedAt = formData.get("startedAt");
  const endedAt = formData.get("endedAt");
  const reportContent = formData.get("reportContent");
  const homeworkContent = formData.get("homeworkContent");

  if (typeof lessonId !== "string" || !lessonId)
    throw new Error("필수 항목 누락: 수업 선택");
  if (typeof teacherId !== "string" || !teacherId)
    throw new Error("필수 항목 누락: 작성 선생님");
  if (typeof lessonType !== "string" || !LESSON_TYPES.includes(lessonType as LessonType))
    throw new Error("필수 항목 누락: 수업 종류");
  if (typeof startedAt !== "string" || !startedAt)
    throw new Error("필수 항목 누락: 시작 시간");
  if (typeof endedAt !== "string" || !endedAt)
    throw new Error("필수 항목 누락: 종료 시간");
  if (typeof reportContent !== "string" || !reportContent.trim())
    throw new Error("필수 항목 누락: 보고서 내용");
  if (typeof homeworkContent !== "string")
    throw new Error("필수 항목 누락: 숙제 내용");

  const start = new Date(startedAt);
  const end = new Date(endedAt);
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    throw new Error("종료 시간은 시작 시간보다 이후여야 합니다.");
  }

  await pool.execute(
    `INSERT INTO reports
       (lesson_id, teacher_id, lesson_type, started_at, ended_at, report_content, homework_content)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      lessonId,
      teacherId,
      lessonType,
      startedAt.replace("T", " "),
      endedAt.replace("T", " "),
      reportContent.trim(),
      homeworkContent.trim(),
    ],
  );

  redirect("/reports/new?saved=1");
}
