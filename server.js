const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 7000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'save',
  port: 3306
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// Home Route
app.get('/', (req, res) => {
  res.render('index');
});

// Members Routes
app.get('/members', (req, res) => {
  db.query('SELECT * FROM members', (err, results) => {
    if (err) return res.status(500).send(err);
    res.render('members', { members: results });
  });
});

app.post('/members', (req, res) => {
  const { full_name, email, phone, password } = req.body;
  const sql = 'INSERT INTO members (full_name, email, phone, password, joined_at) VALUES (?, ?, ?, ?, NOW())';
  db.query(sql, [full_name, email, phone, password], (err) => {
    if (err) return res.status(500).send(err);
    res.redirect('/members');
  });
});

// Update member
app.put('/members/:id', (req, res) => {
  const { id } = req.params;
  const { full_name, email, phone, password } = req.body;
  
  let sql, params;
  if (password && password.trim() !== '') {
    // Update with password
    sql = 'UPDATE members SET full_name = ?, email = ?, phone = ?, password = ? WHERE id = ?';
    params = [full_name, email, phone, password, id];
  } else {
    // Update without password
    sql = 'UPDATE members SET full_name = ?, email = ?, phone = ? WHERE id = ?';
    params = [full_name, email, phone, id];
  }
  
  db.query(sql, params, (err, result) => {
    if (err) {
      console.error('Error updating member:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.json({ success: true, message: 'Member updated successfully' });
  });
});

// Delete member
app.delete('/members/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM members WHERE id = ?';
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Error deleting member:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.json({ success: true, message: 'Member deleted successfully' });
  });
});

// Admin Routes
app.get('/admin', (req, res) => {
  res.render('admin_login');
});

app.post('/admin', (req, res) => {
  const { username, password } = req.body;
  const sql = 'SELECT * FROM admins WHERE username = ? AND password = ?';
  db.query(sql, [username, password], (err, results) => {
    if (err) return res.status(500).send(err);
    if (results.length > 0) {
      res.redirect('/admin/dashboard');
    } else {
      res.send('Invalid credentials');
    }
  });
});

app.get('/admin/dashboard', (req, res) => {
  db.query('SELECT * FROM members', (err, members) => {
    if (err) return res.status(500).send(err);

    db.query('SELECT * FROM contributions', (err, contributions) => {
      if (err) return res.status(500).send(err);

      db.query('SELECT * FROM withdrawals', (err, withdrawals) => {
        if (err) return res.status(500).send(err);

        res.render('admin_dashboard', { members, contributions, withdrawals });
      });
    });
  });
});

// Dashboard Summary Route
app.get('/dashboard', (req, res) => {
  db.query('SELECT COUNT(*) AS member_count FROM members', (err, memberResult) => {
    if (err) return res.status(500).send(err);

    db.query('SELECT SUM(amount) AS total_contributions FROM contributions', (err, contribResult) => {
      if (err) return res.status(500).send(err);

      db.query('SELECT SUM(amount) AS total_withdrawals FROM withdrawals', (err, withdrawResult) => {
        if (err) return res.status(500).send(err);

        const data = {
          members: memberResult[0].member_count,
          total_contributions: contribResult[0].total_contributions || 0,
          total_withdrawals: withdrawResult[0].total_withdrawals || 0
        };

        res.render('dashboard', { data });
      });
    });
  });
});

// Contributions Route
app.get('/contributions', (req, res) => {
  const sql = 'SELECT c.*, m.full_name FROM contributions c JOIN members m ON c.member_id = m.id ORDER BY contributed_at DESC';
  db.query(sql, (err, contributions) => {
    if (err) return res.status(500).send(err);
    
    // Also fetch members for the dropdown
    db.query('SELECT id, full_name FROM members ORDER BY full_name', (err, members) => {
      if (err) return res.status(500).send(err);
      res.render('contributions', { contributions, members });
    });
  });
});

app.post('/contributions', (req, res) => {
  const { member_id, amount, description } = req.body;
  const sql = 'INSERT INTO contributions (member_id, amount, description, contributed_at) VALUES (?, ?, ?, NOW())';
  db.query(sql, [member_id, amount, description], (err) => {
    if (err) return res.status(500).send(err);
    res.redirect('/contributions');
  });
});

// Delete contribution route
app.delete('/contributions/:id', (req, res) => {
  const sql = 'DELETE FROM contributions WHERE id = ?';
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true });
  });
});

// Update contribution route
app.put('/contributions/:id', (req, res) => {
  const { member_id, amount, description } = req.body;
  const sql = 'UPDATE contributions SET member_id = ?, amount = ?, description = ? WHERE id = ?';
  db.query(sql, [member_id, amount, description, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true });
  });
});

// Wallet Routes
app.get('/wallet/transactions', (req, res) => {
  const sql = 'SELECT * FROM wallet_transactions ORDER BY transaction_date DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.render('wallet_transactions', { transactions: results });
  });
});

app.post('/wallet/transactions', (req, res) => {
  const { wallet_id, type, amount, description } = req.body;
  const sql = 'INSERT INTO wallet_transactions (wallet_id, type, amount, description) VALUES (?, ?, ?, ?)';
  db.query(sql, [wallet_id, type, amount, description], (err) => {
    if (err) return res.status(500).send(err);
    res.redirect('/wallet/transactions');
  });
});

// Transactions Routes
app.get('/transactions', (req, res) => {
  const sql = `
    SELECT t.*, m.full_name as member_name 
    FROM transactions t 
    LEFT JOIN members m ON t.member_id = m.id 
    ORDER BY t.transaction_date DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.render('transactions', { transactions: results });
  });
});

app.post('/transactions', (req, res) => {
  const { member_id, type, amount, description, category } = req.body;
  const sql = 'INSERT INTO transactions (member_id, type, amount, description, category, transaction_date) VALUES (?, ?, ?, ?, ?, NOW())';
  db.query(sql, [member_id, type, amount, description, category], (err) => {
    if (err) return res.status(500).send(err);
    res.redirect('/transactions');
  });
});

app.get('/transactions/:id', (req, res) => {
  const sql = `
    SELECT t.*, m.full_name as member_name 
    FROM transactions t 
    LEFT JOIN members m ON t.member_id = m.id 
    WHERE t.id = ?
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).send(err);
    if (results.length === 0) return res.status(404).send('Transaction not found');
    res.render('transaction_detail', { transaction: results[0] });
  });
});

app.put('/transactions/:id', (req, res) => {
  const { member_id, type, amount, description, category } = req.body;
  const sql = 'UPDATE transactions SET member_id = ?, type = ?, amount = ?, description = ?, category = ? WHERE id = ?';
  db.query(sql, [member_id, type, amount, description, category, req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true });
  });
});

app.delete('/transactions/:id', (req, res) => {
  const sql = 'DELETE FROM transactions WHERE id = ?';
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true });
  });
});

// Get members for transaction form
app.get('/api/members', (req, res) => {
  db.query('SELECT id, full_name FROM members ORDER BY full_name', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// Newsletter Subscription Route
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body;
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please enter a valid email address.' 
    });
  }
  
  // Check if email already exists
  db.query('SELECT id FROM newsletter_subscribers WHERE email = ?', [email], (err, results) => {
    if (err) {
      console.error('Database error in newsletter subscription:', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Database error: ' + (err.code === 'ER_NO_SUCH_TABLE' ? 'Newsletter table not found. Please run database setup.' : err.message)
      });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'This email is already subscribed to our newsletter.' 
      });
    }
    
    // Insert new subscriber
    const sql = 'INSERT INTO newsletter_subscribers (email, subscribed_at) VALUES (?, NOW())';
    db.query(sql, [email], (err) => {
      if (err) {
        console.error('Database error inserting newsletter subscriber:', err);
        return res.status(500).json({ 
          success: false, 
          message: 'Failed to subscribe. Please try again. Error: ' + err.message
        });
      }
      
      res.json({ 
        success: true, 
        message: 'Thank you for subscribing! You\'ll receive our latest updates soon.' 
      });
    });
  });
});

// Reports Route
app.get('/reports', (req, res) => {
  res.render('reports');
});

// Settings Route
app.get('/settings', (req, res) => {
  res.render('settings');
});

// Privacy Policy Route
app.get('/privacy', (req, res) => {
  res.render('privacy');
});

// Terms of Service Route
app.get('/terms', (req, res) => {
  res.render('terms');
});

// Cookie Policy Route
app.get('/cookies', (req, res) => {
  res.render('cookies');
});

// Blog Route
app.get('/blog', (req, res) => {
  res.render('blog');
});

// Individual Blog Post Routes
app.get('/blog/ultimate-guide-group-management', (req, res) => {
  res.render('blog-post', {
    title: 'The Ultimate Guide to Successful Group Management',
    category: 'Group Management',
    author: 'Kevin Orieko',
    authorRole: 'Founder & CEO',
    date: 'March 15, 2024',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/financial-planning-tips', (req, res) => {
  res.render('blog-post', {
    title: '10 Essential Financial Planning Tips for Groups',
    category: 'Finance',
    author: 'Benjamin Bahati',
    authorRole: 'Financial Advisor',
    date: 'March 12, 2024',
    image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/building-trust-group-management', (req, res) => {
  res.render('blog-post', {
    title: 'Building Trust in Group Financial Management',
    category: 'Management',
    author: 'Dylan David',
    authorRole: 'Group Management Expert',
    date: 'March 10, 2024',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/technology-group-management', (req, res) => {
  res.render('blog-post', {
    title: 'Leveraging Technology for Better Group Management',
    category: 'Tips & Tricks',
    author: 'Mitchell Ntabo',
    authorRole: 'Technology Consultant',
    date: 'March 8, 2024',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/setting-savings-goals', (req, res) => {
  res.render('blog-post', {
    title: 'Setting and Achieving Group Savings Goals',
    category: 'Finance',
    author: 'David Brown',
    authorRole: 'Savings Specialist',
    date: 'March 5, 2024',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/resolving-conflicts', (req, res) => {
  res.render('blog-post', {
    title: 'Resolving Conflicts in Group Financial Decisions',
    category: 'Management',
    author: 'Lisa Chen',
    authorRole: 'Conflict Resolution Expert',
    date: 'March 3, 2024',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
  });
});

app.get('/blog/success-stories', (req, res) => {
  res.render('blog-post', {
    title: 'Success Stories: Groups That Transformed Their Communities',
    category: 'Tips & Tricks',
    author: 'Maria Garcia',
    authorRole: 'Community Development Specialist',
    date: 'March 1, 2024',
    image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000&h=600&fit=crop',
    authorImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
  });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
