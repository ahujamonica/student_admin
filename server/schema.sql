CREATE DATABASE IF NOT EXISTS student_admin;
USE student_admin;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  age INT NOT NULL,
  -- MySQL fills this itself: Monica Ahuja -> MA
  initials VARCHAR(2) AS (UPPER(CONCAT(LEFT(first_name, 1), LEFT(last_name, 1)))) STORED
);

USE student_admin;
ALTER TABLE students ADD COLUMN student_code VARCHAR(20) UNIQUE;
UPDATE students SET student_code = CONCAT('ID', id) WHERE id > 0;