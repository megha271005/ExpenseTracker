INSERT INTO users (id, name, email, password_hash, role, is_active)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'System',
  'system@expense-tracker.local',
  crypt('system-password', gen_salt('bf')),
  'SYSTEM',
  TRUE
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO categories (owner_user_id, name, category_type, is_default)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Salary', 'INCOME', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Food', 'EXPENSE', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Travel', 'EXPENSE', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Shopping', 'EXPENSE', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Bills', 'EXPENSE', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Entertainment', 'EXPENSE', TRUE),
  ('00000000-0000-0000-0000-000000000001', 'Other', 'EXPENSE', TRUE)
ON CONFLICT (owner_user_id, category_type, name) DO NOTHING;