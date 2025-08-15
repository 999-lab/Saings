-- Thee App Database Setup
-- Run this SQL file to create all necessary tables

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `save`;
USE `save`;

-- Members table
CREATE TABLE IF NOT EXISTS `members` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Contributions table
CREATE TABLE IF NOT EXISTS `contributions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `member_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `description` text,
  `contributed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `member_id` (`member_id`),
  CONSTRAINT `contributions_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Withdrawals table
CREATE TABLE IF NOT EXISTS `withdrawals` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `member_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `description` text,
  `withdrawn_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `member_id` (`member_id`),
  CONSTRAINT `withdrawals_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Transactions table (NEW)
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `member_id` int(11) DEFAULT NULL,
  `type` enum('income','expense') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `description` text,
  `category` varchar(100) DEFAULT NULL,
  `transaction_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `member_id` (`member_id`),
  KEY `type` (`type`),
  KEY `category` (`category`),
  KEY `transaction_date` (`transaction_date`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Wallet transactions table
CREATE TABLE IF NOT EXISTS `wallet_transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `wallet_id` int(11) NOT NULL,
  `type` enum('credit','debit') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `description` text,
  `transaction_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `wallet_id` (`wallet_id`),
  KEY `type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Admins table
CREATE TABLE IF NOT EXISTS `admins` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Newsletter Subscribers table
CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO `admins` (`username`, `password`, `email`) VALUES 
('admin', 'admin123', 'admin@theeapp.com');

-- Insert sample members
INSERT IGNORE INTO `members` (`full_name`, `email`, `phone`, `password`) VALUES 
('John Doe', 'john@example.com', '+254700000001', 'password123'),
('Jane Smith', 'jane@example.com', '+254700000002', 'password123'),
('Mike Johnson', 'mike@example.com', '+254700000003', 'password123'),
('Sarah Wilson', 'sarah@example.com', '+254700000004', 'password123'),
('David Brown', 'david@example.com', '+254700000005', 'password123');

-- Insert sample contributions
INSERT IGNORE INTO `contributions` (`member_id`, `amount`, `description`) VALUES 
(1, 1000.00, 'Monthly contribution'),
(2, 1500.00, 'Monthly contribution'),
(3, 2000.00, 'Monthly contribution'),
(4, 1200.00, 'Monthly contribution'),
(5, 1800.00, 'Monthly contribution');

-- Insert sample withdrawals
INSERT IGNORE INTO `withdrawals` (`member_id`, `amount`, `description`) VALUES 
(1, 500.00, 'Emergency withdrawal'),
(2, 750.00, 'Loan repayment'),
(3, 1000.00, 'Medical expenses');

-- Insert sample transactions
INSERT IGNORE INTO `transactions` (`member_id`, `type`, `amount`, `description`, `category`) VALUES 
(1, 'income', 1000.00, 'Monthly contribution from John Doe', 'contribution'),
(2, 'income', 1500.00, 'Monthly contribution from Jane Smith', 'contribution'),
(3, 'income', 2000.00, 'Monthly contribution from Mike Johnson', 'contribution'),
(4, 'income', 1200.00, 'Monthly contribution from Sarah Wilson', 'contribution'),
(5, 'income', 1800.00, 'Monthly contribution from David Brown', 'contribution'),
(1, 'expense', 500.00, 'Emergency withdrawal for John Doe', 'withdrawal'),
(2, 'expense', 750.00, 'Loan repayment for Jane Smith', 'withdrawal'),
(3, 'expense', 1000.00, 'Medical expenses for Mike Johnson', 'withdrawal'),
(NULL, 'income', 500.00, 'Interest earned', 'other'),
(NULL, 'expense', 200.00, 'Administrative fees', 'fee');

-- Insert sample wallet transactions
INSERT IGNORE INTO `wallet_transactions` (`wallet_id`, `type`, `amount`, `description`) VALUES 
(1, 'credit', 1000.00, 'Initial deposit'),
(1, 'debit', 500.00, 'Payment to member'),
(2, 'credit', 1500.00, 'Member contribution'),
(2, 'debit', 750.00, 'Withdrawal request');

-- Show table structure
SHOW TABLES;

-- Show sample data
SELECT 'Members' as table_name, COUNT(*) as count FROM members
UNION ALL
SELECT 'Contributions', COUNT(*) FROM contributions
UNION ALL
SELECT 'Withdrawals', COUNT(*) FROM withdrawals
UNION ALL
SELECT 'Transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'Wallet Transactions', COUNT(*) FROM wallet_transactions
UNION ALL
SELECT 'Admins', COUNT(*) FROM admins; 