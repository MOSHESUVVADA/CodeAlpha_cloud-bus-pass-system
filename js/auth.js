/**
  Cloud-Based Bus Pass System - Authentication Script
  Handles signup validation, login checking, and session setup.
*/

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const alertContainer = document.getElementById('alertContainer');

  // Helper to show alert messages
  function showAlert(message, type = 'danger') {
    if (!alertContainer) return;
    alertContainer.innerHTML = `
      <div class="alert alert-${type}">
        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
        <span>${message}</span>
      </div>
    `;
    alertContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // --- SIGN IN FLOW ---
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) {
        showAlert('Please fill in all fields.');
        return;
      }

      // Fetch users from localStorage
      const users = db.get('users');
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!user || user.password !== password) {
        showAlert('Invalid email or password.');
        return;
      }

      if (user.status === 'suspended') {
        showAlert('Your account has been suspended. Please contact admin.');
        return;
      }

      // Success: Save Session
      setCurrentUser({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      });

      // Redirect based on role
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'mypasses.html';
      }
    });
  }

  // --- SIGN UP FLOW ---
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      // Basic validation
      if (!name || !email || !phone || !password || !confirmPassword) {
        showAlert('All fields are required.');
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showAlert('Please enter a valid email address.');
        return;
      }

      // Phone validation (10 digit numeric)
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone)) {
        showAlert('Phone number must be exactly 10 digits.');
        return;
      }

      // Password length
      if (password.length < 6) {
        showAlert('Password must be at least 6 characters long.');
        return;
      }

      // Match confirmation
      if (password !== confirmPassword) {
        showAlert('Passwords do not match.');
        return;
      }

      // Check if user already exists
      const users = db.get('users');
      const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) {
        showAlert('Email is already registered.');
        return;
      }

      // Register new user
      const newUser = {
        id: 'u' + (users.length + 1),
        name: name,
        email: email,
        phone: phone,
        password: password,
        role: 'user', // standard user by default
        status: 'active',
        joinedDate: new Date().toISOString().split('T')[0]
      };

      users.push(newUser);
      db.set('users', users);

      // Log in immediately
      setCurrentUser({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      });

      // Show success alert and redirect after brief pause
      showAlert('Registration successful! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'booking.html';
      }, 1500);
    });
  }
});
