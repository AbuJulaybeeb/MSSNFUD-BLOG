document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.querySelector('form');

  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const fullname = document.getElementById('fullname').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const regno = document.getElementById('regno').value;
    const username = document.getElementById('username').value;

    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: fullname,
        email: email,
        password: password,
        regNo: regno,
        username: username,
      }),
    });

    if (response.ok) {
      // Registration successful, redirect to login page
      window.location.href = '/login.html';
    } else {
      // Handle errors
      const errorData = await response.json();
      alert(`Registration failed: ${errorData.message}`);
    }
  });
});