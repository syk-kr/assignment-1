-- 강쌤과외 수업 보고서 MVP — MySQL 스키마
CREATE DATABASE IF NOT EXISTS kangsam_project CHARACTER SET utf8mb4;
USE kangsam_project;

-- 선생님
-- 주/보충 선생님 구분은 lessons.main_teacher_id와의 관계로 판단
-- 온택트 선생님 구분은 is_ontact 속성으로 판단
CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  is_ontact BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 수업
-- 1:1 과외 형식으로 학생 1명, 미리 지정된 주 선생님 1명
CREATE TABLE lessons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  main_teacher_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (main_teacher_id) REFERENCES teachers(id)
);

-- 보고서
-- teacher_id는 주/보충/온택트 어떤 선생님이든 가능
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lesson_id INT NOT NULL,
  teacher_id INT NOT NULL,
  lesson_type VARCHAR(20) NOT NULL, -- '정규' | '보강' | '온택트'
  started_at DATETIME NOT NULL,
  ended_at DATETIME NOT NULL,
  report_content TEXT NOT NULL,
  homework_content TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id),
  CHECK (ended_at > started_at)
);

CREATE INDEX idx_reports_lesson_id ON reports(lesson_id);
CREATE INDEX idx_lessons_student_id ON lessons(student_id);
