-- 📁 src/core/database/migrations/add_indices_training.sql
-- ⚙️ Performance-Indizes für Trainingsmodule

CREATE INDEX IF NOT EXISTS idx_training_completions_tenant_user_course_status
  ON training_completions (tenant_id, user_id, course_id, status);

CREATE INDEX IF NOT EXISTS idx_training_chapters_tenant_course_position
  ON training_chapters (tenant_id, course_id, position);

CREATE INDEX IF NOT EXISTS idx_training_contents_tenant_chapter
  ON training_contents (tenant_id, chapter_id, position);

  