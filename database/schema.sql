-- ===========================================
-- Campus Saathi System
-- Database Schema - MySQL
-- ===========================================

CREATE DATABASE IF NOT EXISTS campus_saathi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_saathi;

-- ===========================================
-- STUDENTS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  course VARCHAR(100) NOT NULL,
  roll_number VARCHAR(50) NOT NULL UNIQUE,
  profile_pic VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_roll_number (roll_number)
);

-- ===========================================
-- ADMINS TABLE (Including HOD Role)
-- ===========================================
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'hod') DEFAULT 'admin',
  department VARCHAR(100) DEFAULT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- ===========================================
-- TEACHERS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  department VARCHAR(100) NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- ===========================================
-- COMPLAINTS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT DEFAULT NULL,
  title VARCHAR(200) NOT NULL,
  category ENUM('classroom','teacher','transport','fees','other') NOT NULL,
  description TEXT NOT NULL,
  image_path VARCHAR(255) DEFAULT NULL,
  is_anonymous TINYINT(1) DEFAULT 0,
  status ENUM('pending','in_progress','resolved') DEFAULT 'pending',
  admin_remark TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL,
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_student_id (student_id)
);

-- ===========================================
-- SUGGESTIONS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS suggestions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) DEFAULT 'general',
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  approved_by INT DEFAULT NULL,
  approved_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_student_id (student_id),
  INDEX idx_status (status)
);

-- ===========================================
-- VOTES TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS votes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  suggestion_id INT NOT NULL,
  student_id INT NOT NULL,
  vote_type ENUM('support','oppose') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (suggestion_id) REFERENCES suggestions(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE KEY unique_vote (suggestion_id, student_id),
  INDEX idx_suggestion_id (suggestion_id),
  INDEX idx_student_id (student_id)
);

-- ===========================================
-- DONATIONS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS donations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT DEFAULT NULL,
  item_name VARCHAR(200) NOT NULL,
  item_category ENUM('books','clothes','study_materials','electronics','other') NOT NULL,
  description TEXT NOT NULL,
  contact_name VARCHAR(100) NOT NULL,
  contact_email VARCHAR(150) NOT NULL,
  contact_phone VARCHAR(20) DEFAULT NULL,
  status ENUM('available','claimed','fulfilled') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL,
  INDEX idx_category (item_category),
  INDEX idx_status (status)
);

-- ===========================================
-- NOTIFICATIONS TABLE
-- ===========================================
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT DEFAULT NULL,
  sent_by INT DEFAULT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info','warning','success','urgent') DEFAULT 'info',
  is_broadcast TINYINT(1) DEFAULT 0,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (sent_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_student_id (student_id),
  INDEX idx_is_read (is_read),
  INDEX idx_is_broadcast (is_broadcast)
);

-- ===========================================
-- SEED DATA - Sample Admin & HOD
-- Password: admin123 (bcrypt hashed)
-- ===========================================
INSERT INTO admins (name, email, password, role, department) VALUES
('System Administrator', 'admin@campus.edu',
 '$2a$10$v2Dw4M.u4wpJs96GOvwrNObRGEK7fCw72f.ONpT7r6m58ebodOhYC', 'admin', NULL),
('HOD Computer Science', 'hod.cs@campus.edu',
 '$2a$10$v2Dw4M.u4wpJs96GOvwrNObRGEK7fCw72f.ONpT7r6m58ebodOhYC', 'hod', 'Computer Science');

-- ===========================================
-- SEED DATA - Sample Students
-- Password for all: student123
-- ===========================================
-- Password for all students below: student123
INSERT INTO students (name, email, password, course, roll_number) VALUES
('Arjun Sharma', 'arjun@student.edu',
 '$2a$10$OYvOG2e8TGyiDhUdXDlGsuL.zVKUIVv5BJkGTUl7CqRpTa7aGauTW', 'Computer Science', 'CS2024001'),
('Priya Patel', 'priya@student.edu',
 '$2a$10$OYvOG2e8TGyiDhUdXDlGsuL.zVKUIVv5BJkGTUl7CqRpTa7aGauTW', 'Information Technology', 'IT2024002'),
('Rohan Mehta', 'rohan@student.edu',
 '$2a$10$OYvOG2e8TGyiDhUdXDlGsuL.zVKUIVv5BJkGTUl7CqRpTa7aGauTW', 'Electronics Engineering', 'EE2024003');

-- ===========================================
-- SEED DATA - Sample Teachers
-- Password for all: teacher123
-- ===========================================
INSERT INTO teachers (name, email, password, department) VALUES
('Dr. Suresh Kumar', 'suresh@teacher.edu',
 '$2a$10$OYvOG2e8TGyiDhUdXDlGsuL.zVKUIVv5BJkGTUl7CqRpTa7aGauTW', 'Computer Science'),
('Prof. Anjali Devi', 'anjali@teacher.edu',
 '$2a$10$OYvOG2e8TGyiDhUdXDlGsuL.zVKUIVv5BJkGTUl7CqRpTa7aGauTW', 'Physics');

-- ===========================================
-- SEED DATA - Sample Complaints
-- ===========================================
INSERT INTO complaints (student_id, title, category, description, status) VALUES
(1, 'Projector not working in Lab 3', 'classroom', 'The projector in Lab 3 has been malfunctioning for 2 weeks. It causes difficulties during practical sessions.', 'pending'),
(2, 'Bus Route 5 always delayed', 'transport', 'Bus route 5 is consistently 30 minutes late causing students to miss first lectures.', 'in_progress'),
(3, 'Classroom A4 cleanliness issue', 'classroom', 'Classroom A4 is not cleaned regularly. Dusty fans and dirty floor.', 'resolved'),
(1, 'Difficulty paying semester fees', 'fees', 'Requesting installment option for semester fees due to financial constraints.', 'pending'),
(NULL, 'Teaching methodology concern in Math', 'teacher', 'Some students feel the pace is too fast without adequate revision sessions.', 'pending');

-- ===========================================
-- SEED DATA - Sample Suggestions
-- ===========================================
INSERT INTO suggestions (student_id, title, description, category, status) VALUES
(1, 'Extend Library Timings', 'Library should be open until 10 PM on weekdays to allow students more study time during exam periods.', 'library', 'approved'),
(2, 'Add Drinking Water Points', 'Install water purifiers on every floor for easier access to clean drinking water.', 'facilities', 'approved'),
(3, 'Online Exam Portal', 'Create a digital exam portal to reduce paper usage and enable faster result processing.', 'academic', 'pending');

-- ===========================================
-- SEED DATA - Sample Votes
-- ===========================================
INSERT INTO votes (suggestion_id, student_id, vote_type) VALUES
(1, 1, 'support'),
(1, 2, 'support'),
(1, 3, 'support'),
(2, 1, 'support'),
(2, 2, 'support'),
(2, 3, 'oppose');

-- ===========================================
-- SEED DATA - Sample Donations
-- ===========================================
INSERT INTO donations (student_id, item_name, item_category, description, contact_name, contact_email, contact_phone) VALUES
(1, 'Engineering Mathematics Textbook', 'books', 'Erwin Kreyszig - Advanced Engineering Mathematics, 10th Edition. Good condition.', 'Arjun Sharma', 'arjun@student.edu', '9876543210'),
(2, 'Winter Jacket', 'clothes', 'Blue winter jacket, size L, worn only once. Perfect for cold hostel nights.', 'Priya Patel', 'priya@student.edu', '9876543211'),
(3, 'Scientific Calculator', 'study_materials', 'Casio FX-991ES Plus. Fully functional, includes cover.', 'Rohan Mehta', 'rohan@student.edu', '9876543212');

-- ===========================================
-- SEED DATA - Sample Notifications
-- ===========================================
INSERT INTO notifications (student_id, sent_by, title, message, type, is_broadcast) VALUES
(NULL, 1, 'Welcome to Campus Saathi Portal', 'Dear students, we are pleased to launch Campus Saathi. Use it to report issues, suggest improvements, and make your campus better!', 'info', 1),
(NULL, 1, 'Exam Schedule Released', 'End-semester examination schedule has been published. Please check the Academic section for dates and venues.', 'info', 1),
(1, 1, 'Complaint Update - Projector Issue', 'Your complaint about the projector in Lab 3 has been received and assigned to the maintenance team.', 'success', 0);
