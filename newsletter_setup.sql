-- Newsletter Subscribers Table Setup
-- Run this script in your MySQL database (save)

-- Create the newsletter_subscribers table
CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert some sample subscribers (optional)
INSERT IGNORE INTO `newsletter_subscribers` (`email`, `subscribed_at`) VALUES
('test@example.com', NOW()),
('demo@theeapp.com', NOW());

-- Verify the table was created
SELECT 'Newsletter subscribers table created successfully!' as status;
SELECT COUNT(*) as total_subscribers FROM newsletter_subscribers; 