-- eBarangay database: schema + demo data
-- Import in phpMyAdmin (Import tab) or run: npm run setup
-- Demo logins:  staff@ebarangay.test / Staff1234
--               juan@example.com / Resident1234   maria@example.com / Resident1234

CREATE DATABASE IF NOT EXISTS ebarangay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ebarangay;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS resident_profiles;
DROP TABLE IF EXISTS request_types;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('resident','staff') NOT NULL DEFAULT 'resident',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE resident_profiles (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        INT UNSIGNED NOT NULL,
  purok          VARCHAR(60)  NOT NULL,
  address        VARCHAR(200) NOT NULL,
  birthdate      DATE NOT NULL,
  contact_number CHAR(11) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_profiles_user (user_id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE request_types (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name            VARCHAR(80)  NOT NULL,
  description     VARCHAR(255) NOT NULL,
  fee             DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  processing_days TINYINT UNSIGNED NOT NULL DEFAULT 3,
  PRIMARY KEY (id),
  UNIQUE KEY uq_types_name (name)
) ENGINE=InnoDB;

CREATE TABLE requests (
  id                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id               INT UNSIGNED NOT NULL,
  request_type_id       INT UNSIGNED NOT NULL,
  purpose               VARCHAR(255) NOT NULL,
  status                ENUM('Pending','Under Review','Approved','Ready for Pickup','Released','Rejected','Cancelled') NOT NULL DEFAULT 'Pending',
  rejection_reason      VARCHAR(255) NULL,
  fee                   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  date_requested        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expected_release_date DATE NOT NULL,
  date_released         DATETIME NULL,
  updated_by            INT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY idx_requests_user (user_id),
  KEY idx_requests_status (status),
  CONSTRAINT fk_requests_user    FOREIGN KEY (user_id)         REFERENCES users (id)         ON DELETE CASCADE,
  CONSTRAINT fk_requests_type    FOREIGN KEY (request_type_id) REFERENCES request_types (id) ON DELETE RESTRICT,
  CONSTRAINT fk_requests_updater FOREIGN KEY (updated_by)      REFERENCES users (id)         ON DELETE SET NULL
) ENGINE=InnoDB;

-- Demo data -----------------------------------------------------------
INSERT INTO request_types (id, name, description, fee, processing_days) VALUES
  (1, 'Barangay Clearance',        'General-purpose clearance for employment, travel or IDs.', 50.00, 3),
  (2, 'Certificate of Residency',  'Proof that you live in this barangay.',                     30.00, 2),
  (3, 'Certificate of Indigency',  'For scholarships, medical and social assistance.',           0.00, 2),
  (4, 'Business Clearance',        'Required to open or renew a small business.',              200.00, 5);

INSERT INTO users (id, full_name, email, password_hash, role) VALUES
  (1, 'Barangay Secretary', 'staff@ebarangay.test', '$2a$10$twh6k2KPn70wBhWe16BTbekRUhuks/196qD0tbNZZaAedC0qqgbs.', 'staff'),
  (2, 'Juan Dela Cruz',     'juan@example.com',     '$2a$10$LrtmTYzvVsOY5L5y5XnBCO9OVuPvv18sHJ.rHTG9/LPw4nripT.3S', 'resident'),
  (3, 'Maria Santos',       'maria@example.com',    '$2a$10$LrtmTYzvVsOY5L5y5XnBCO9OVuPvv18sHJ.rHTG9/LPw4nripT.3S', 'resident');

INSERT INTO resident_profiles (user_id, purok, address, birthdate, contact_number) VALUES
  (2, 'Purok 3', '12 Rizal Street',        '1998-05-14', '09171234567'),
  (3, 'Purok 5', '48 Mabini Street',       '1958-11-02', '09281234567');

INSERT INTO requests (user_id, request_type_id, purpose, status, rejection_reason, fee, date_requested, expected_release_date, date_released, updated_by) VALUES
  (2, 1, 'Job application requirements',   'Pending',          NULL, 50.00, NOW() - INTERVAL 1 DAY,  CURDATE() + INTERVAL 2 DAY,  NULL, NULL),
  (2, 2, 'School enrollment of my sibling','Ready for Pickup', NULL, 30.00, NOW() - INTERVAL 3 DAY,  CURDATE(),                   NULL, 1),
  (3, 3, 'Medical assistance application', 'Under Review',     NULL,  0.00, NOW() - INTERVAL 2 DAY,  CURDATE() + INTERVAL 1 DAY,  NULL, 1),
  (3, 4, 'Renewal of my sari-sari store',  'Rejected', 'Missing proof of previous permit. Please bring a copy and reapply.', 160.00, NOW() - INTERVAL 6 DAY, CURDATE() - INTERVAL 1 DAY, NULL, 1),
  (3, 1, 'Senior citizen ID application',  'Released',         NULL, 40.00, NOW() - INTERVAL 9 DAY,  CURDATE() - INTERVAL 5 DAY,  NOW() - INTERVAL 5 DAY, 1);
