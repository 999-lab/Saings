const mysql = require('mysql');

// Database connection configuration
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'save',
  port: 3306
});

// Connect to database
db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL database');
  
  // Create newsletter_subscribers table
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS \`newsletter_subscribers\` (
      \`id\` int(11) NOT NULL AUTO_INCREMENT,
      \`email\` varchar(255) NOT NULL,
      \`subscribed_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      \`is_active\` tinyint(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`email\` (\`email\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;
  
  db.query(createTableSQL, (err, result) => {
    if (err) {
      console.error('❌ Error creating newsletter_subscribers table:', err);
      return;
    }
    console.log('✅ Newsletter subscribers table created successfully!');
    
    // Insert sample data
    const insertSampleSQL = `
      INSERT IGNORE INTO \`newsletter_subscribers\` (\`email\`, \`subscribed_at\`) VALUES
      ('test@example.com', NOW()),
      ('demo@theeapp.com', NOW());
    `;
    
    db.query(insertSampleSQL, (err, result) => {
      if (err) {
        console.error('❌ Error inserting sample data:', err);
        return;
      }
      console.log('✅ Sample newsletter subscribers added!');
      
      // Verify the table
      db.query('SELECT COUNT(*) as count FROM newsletter_subscribers', (err, results) => {
        if (err) {
          console.error('❌ Error checking table:', err);
          return;
        }
        console.log(`✅ Newsletter subscribers table is ready with ${results[0].count} subscribers`);
        console.log('🎉 Newsletter subscription system is now ready to use!');
        
        // Close connection
        db.end();
      });
    });
  });
}); 