USE hospital_management;

INSERT INTO hospitals (name, location, created_at, updated_at)
VALUES
  ('City General Hospital', 'Downtown', NOW(), NOW()),
  ('Sunrise Medical Center', 'East Side', NOW(), NOW()),
  ('Green Valley Hospital', 'West End', NOW(), NOW())
ON DUPLICATE KEY UPDATE
  location = VALUES(location),
  updated_at = NOW();

INSERT INTO users (name, email, password, role, created_at, updated_at)
VALUES
  ('System Admin', 'admin@hospital.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'admin', NOW(), NOW()),
  ('Dr. Alice Brown', 'alice.brown@hospital.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'doctor', NOW(), NOW()),
  ('Dr. David Wilson', 'david.wilson@hospital.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'doctor', NOW(), NOW()),
  ('Dr. Emily Carter', 'emily.carter@hospital.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'doctor', NOW(), NOW()),
  ('John Patient', 'john.patient@example.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'patient', NOW(), NOW()),
  ('Sarah Patient', 'sarah.patient@example.com', '$2b$10$R42t7GsJk6P3n0JVpaz6euI6.PTWMukYdR4P9J66yUfX2KF1be9J2', 'patient', NOW(), NOW())
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  updated_at = NOW();

INSERT INTO doctors (user_id, hospital_id, specialization, consultation_fee, created_at, updated_at)
VALUES
  ((SELECT id FROM users WHERE email = 'alice.brown@hospital.com'), (SELECT id FROM hospitals WHERE name = 'City General Hospital'), 'Cardiology', 1500.00, NOW(), NOW()),
  ((SELECT id FROM users WHERE email = 'david.wilson@hospital.com'), (SELECT id FROM hospitals WHERE name = 'Sunrise Medical Center'), 'Neurology', 1800.00, NOW(), NOW()),
  ((SELECT id FROM users WHERE email = 'emily.carter@hospital.com'), (SELECT id FROM hospitals WHERE name = 'Green Valley Hospital'), 'Orthopedics', 1400.00, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  specialization = VALUES(specialization),
  consultation_fee = VALUES(consultation_fee),
  updated_at = NOW();

INSERT INTO patients (user_id, age, gender, created_at, updated_at)
VALUES
  ((SELECT id FROM users WHERE email = 'john.patient@example.com'), 34, 'male', NOW(), NOW()),
  ((SELECT id FROM users WHERE email = 'sarah.patient@example.com'), 29, 'female', NOW(), NOW())
ON DUPLICATE KEY UPDATE
  age = VALUES(age),
  gender = VALUES(gender),
  updated_at = NOW();
