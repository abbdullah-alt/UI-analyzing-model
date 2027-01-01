-- ============================================================================
-- ROAST//LAB v2.0 — Database Schema Export (MySQL-Compatible DDL)
-- Runtime uses SQLite automatically (backend/roastlab.db); import this script
-- into MySQL / phpMyAdmin anytime if using DATABASE_URL=mysql+pymysql://...
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `roastlab_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `roastlab_db`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('normal', 'premium') NOT NULL DEFAULT 'normal',
  `premium_uses_total` INT NOT NULL DEFAULT 0,
  `premium_uses_left` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `audits` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(180) NOT NULL DEFAULT 'UI Audit',
  `input_html` LONGTEXT NOT NULL,
  `redesigned_html` LONGTEXT NOT NULL,
  `tone` ENUM('constructive', 'brutal') NOT NULL DEFAULT 'constructive',
  `theme` VARCHAR(60) NOT NULL DEFAULT 'midnight_slate',
  `improvement_level` ENUM('polish', 'balanced', 'complete', 'premium') NOT NULL DEFAULT 'polish',
  `overall_score` INT NOT NULL DEFAULT 0,
  `scores_json` TEXT NOT NULL,
  `critiques_json` LONGTEXT NOT NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_audits_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `premium_usage_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `audit_id` INT NULL,
  `remaining_after` INT NOT NULL,
  `used_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usage_audit` FOREIGN KEY (`audit_id`) REFERENCES `audits`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Demo accounts are auto-seeded with real bcrypt hashes on FastAPI startup:
-- Normal:  user@roastlab.dev / User@123  (role='normal', 0 premium uses)
-- Premium: pro@roastlab.dev  / Pro@123   (role='premium', 50/50 premium uses)
