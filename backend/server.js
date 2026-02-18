const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

// Create MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // default XAMPP user
  password: '', // default XAMPP password is empty
  database: 'blogdb'
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  if (db.state === 'authenticated') {
    res.json({ success: true, message: 'Server and database are running' });
  } else {
    res.status(500).json({ success: false, message: 'Database connection issue' });
  }
});

// API endpoint to fetch all blog posts
app.get('/api/posts', (req, res) => {
  db.query('SELECT * FROM posts', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch posts' });
    }
    res.json(results);
  });
});

// Register endpoint
app.post('/api/register', async (req, res) => {
  console.log('Received registration body:', req.body); // Log entire request body
  const { fullName, email, password, regNo, username } = req.body;
  if (!fullName || !email || !password || !regNo || !username) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required: fullName, email, password, regNo, username'
    });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      'INSERT INTO users (fullName, email, password, regNo, username) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, hashedPassword, regNo, username],
      (err, result) => {
        if (err) {
          console.error('Registration error:', err); // Log error
          if (err.code === 'ER_DUP_ENTRY') {
            // Check which field caused the duplicate error
            let message = 'Duplicate entry';
            if (err.sqlMessage.includes('email')) message = 'Email already exists';
            else if (err.sqlMessage.includes('username')) message = 'Username already exists';
            else if (err.sqlMessage.includes('regNo')) message = 'Registration number already exists';
            return res.status(400).json({ success: false, message });
          }
          return res.status(400).json({ success: false, message: 'Registration failed', error: err });
        }
        console.log('User registered:', { fullName, email, regNo, username }); // Log success
        res.json({
          success: true,
          message: 'User registered',
          user: { id: result.insertId, fullName, email, regNo, username }
        });
      }
    );
  } catch (error) {
    console.error('Server error:', error); // Log server error
    res.status(500).json({ success: false, message: 'Server error', error });
  }
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.query(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (err, results) => {
      if (err || results.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      const user = results[0];
      const match = await bcrypt.compare(password, user.password);
      if (match) {
        const payload = {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            fullName: user.fullName,
            username: user.username
          }
        };

        jwt.sign(
          payload,
          'jwtSecret',
          { expiresIn: 3600 },
          (err, token) => {
            if (err) throw err;
            res.json({ success: true, token, user: payload.user });
          }
        );
      } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    }
  );
});

// Admin routes
app.use('/api/admin', auth);

app.get('/api/admin/posts', (req, res) => {
  db.query('SELECT * FROM posts', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch posts' });
    }
    res.json(results);
  });
});

app.post('/api/posts/:id/like', auth, (req, res) => {
    const postId = req.params.id;
    // For simplicity, we are not checking if the user has already liked the post.
    db.query('UPDATE posts SET likes = likes + 1 WHERE id = ?', [postId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to like the post' });
        }
        res.json({ success: true });
    });
});

app.post('/api/posts/:id/comment', auth, (req, res) => {
    const postId = req.params.id;
    const { text } = req.body;
    const userId = req.user.id;

    db.query('INSERT INTO comments (post_id, user_id, text) VALUES (?, ?, ?)', [postId, userId, text], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to add comment' });
        }
        res.json({ success: true });
    });
});

// Catch-all error handler
app.use((err, req, res, next) => {
  console.error('Unexpected error:', err);
  res.status(500).json({ success: false, message: 'Unexpected server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});