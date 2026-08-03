"use client";

import { useState } from "react";
import { createReport } from "./actions";
import type { LessonWithNames, Teacher } from "@/lib/types";
import { Select } from "@/components/select";

const LESSON_TYPES = ["정규", "보강", "온택트"] as const;

export function ReportForm({
  lessons,
  teachers,
}: {
  lessons: LessonWithNames[];
  teachers: Teacher[];
}) {
  const [lessonId, setLessonId] = useState(String(lessons[0]?.id ?? ""));
  const [teacherId, setTeacherId] = useState(
    String(lessons[0]?.main_teacher_id ?? ""),
  );

  function handleLessonChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextLessonId = e.target.value;
    setLessonId(nextLessonId);
    const nextLesson = lessons.find((l) => String(l.id) === nextLessonId);
    if (nextLesson) setTeacherId(String(nextLesson.main_teacher_id));
  }

  return (
    <form action={createReport} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          수업 선택
        </span>
        <Select
          name="lessonId"
          required
          value={lessonId}
          onChange={handleLessonChange}
        >
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.student_name} 학생 - {l.main_teacher_name} 선생님
            </option>
          ))}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          작성 선생님 (수업 선택 시 주 선생님으로 지정되며, 변경 가능)
        </span>
        <Select
          name="teacherId"
          required
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
        >
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
              {t.is_ontact ? " (온택트)" : ""}
            </option>
          ))}
        </Select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          수업 종류
        </span>
        <Select name="lessonType" required defaultValue={LESSON_TYPES[0]}>
          {LESSON_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </label>

      <div className="flex gap-4">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            시작 시간
          </span>
          <input
            type="datetime-local"
            name="startedAt"
            required
            className="h-11 rounded-lg border border-black/[.08] bg-white px-3 dark:border-white/[.145] dark:bg-zinc-950"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            종료 시간
          </span>
          <input
            type="datetime-local"
            name="endedAt"
            required
            className="h-11 rounded-lg border border-black/[.08] bg-white px-3 dark:border-white/[.145] dark:bg-zinc-950"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          보고서 내용
        </span>
        <textarea
          name="reportContent"
          required
          rows={4}
          className="rounded-lg border border-black/[.08] bg-white px-3 py-2 dark:border-white/[.145] dark:bg-zinc-950"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          숙제 내용
        </span>
        <textarea
          name="homeworkContent"
          rows={3}
          className="rounded-lg border border-black/[.08] bg-white px-3 py-2 dark:border-white/[.145] dark:bg-zinc-950"
        />
      </label>

      <button
        type="submit"
        className="mt-2 h-12 rounded-full bg-foreground text-base font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
      >
        저장
      </button>
    </form>
  );
}
