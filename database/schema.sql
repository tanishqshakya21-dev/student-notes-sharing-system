-- Student Notes Sharing System - MySQL 8 schema
CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  branch        VARCHAR(80)  NOT NULL,
  semester      TINYINT      NOT NULL,
  account_role  ENUM('student','admin') NOT NULL DEFAULT 'student',
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  branch      VARCHAR(80)  NOT NULL,
  semester    TINYINT      NOT NULL,
  subject     VARCHAR(120) NOT NULL,
  unit        TINYINT      NOT NULL,
  UNIQUE (branch, semester, subject, unit)
);

CREATE TABLE IF NOT EXISTS notes (
  note_id     INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  category_id INT NOT NULL,
  file_path   VARCHAR(255) NOT NULL,
  file_type   VARCHAR(10),
  file_size   INT,
  status      ENUM('Published','Under Review','Removed') DEFAULT 'Published',
  uploaded_by INT NOT NULL,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(category_id),
  FOREIGN KEY (uploaded_by) REFERENCES users(user_id),
  INDEX idx_notes_status_date (status, upload_date),
  INDEX idx_notes_category (category_id),
  INDEX idx_notes_uploader (uploaded_by)
);

CREATE TABLE IF NOT EXISTS downloads (
  download_id   INT AUTO_INCREMENT PRIMARY KEY,
  note_id       INT NOT NULL,
  user_id       INT NOT NULL,
  download_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (note_id) REFERENCES notes(note_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS activity_log (
  log_id     INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  action     VARCHAR(60) NOT NULL,
  entity     VARCHAR(60),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);
