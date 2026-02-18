// Fetch blog posts from your backend API and display them
function fetchPosts() {
  fetch('http://localhost:5000/api/posts')
    .then(response => response.json())
    .then(posts => {
      const postsDiv = document.getElementById('posts');
      postsDiv.innerHTML = posts.map(post => `
        <div class="post">
          <h3>${post.title}</h3>
          <p>${post.content}</p>
          <small>By ${post.author} on ${new Date(post.createdAt).toLocaleString()}</small>
        </div>
      `).join('');
    })
    .catch(error => {
      console.error('Error fetching posts:', error);
    });
}

// Example login function
function loginUser(email, password) {
  fetch('http://localhost:5000/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        // Save user info in localStorage for persistent login
        localStorage.setItem('user', JSON.stringify(data.user));
        alert('Login successful!');
        // ...redirect or update UI as needed...
      } else {
        alert('Login failed: ' + data.message);
      }
    })
    .catch(error => {
      console.error('Error logging in:', error);
    });
}

// New user registration function
function registerUser(email, password, name) {
  fetch('http://localhost:5000/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name })
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        alert('Registration successful!');
        // Optionally, log the user in or redirect
      } else {
        alert('Registration failed: ' + data.message);
      }
    })
    .catch(error => {
      console.error('Error registering:', error);
    });
}

// Usage example (call these functions as needed):
// fetchPosts();
// registerUser('user@example.com', 'password123', 'User Name');
// loginUser('user@example.com', 'password123');