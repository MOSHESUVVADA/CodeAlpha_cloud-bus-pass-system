/**
  Cloud-Based Bus Pass System - Admin Dashboard Script
  Handles user status management, route CRUD operations, and booking cancellations.
*/

document.addEventListener('DOMContentLoaded', () => {
  // Check admin role
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = 'login.html';
    return;
  }

  // DOM Elements
  const tabItems = document.querySelectorAll('.admin-nav-item');
  const panels = document.querySelectorAll('.admin-content-panel');
  
  // Dashboard Stat Cards
  const statUsers = document.getElementById('statUsers');
  const statRoutes = document.getElementById('statRoutes');
  const statBookings = document.getElementById('statBookings');
  const statRevenue = document.getElementById('statRevenue');

  // Tables
  const usersTableBody = document.getElementById('usersTableBody');
  const routesTableBody = document.getElementById('routesTableBody');
  const bookingsTableBody = document.getElementById('bookingsTableBody');

  // Modals
  const routeModal = document.getElementById('routeModal');
  const routeForm = document.getElementById('routeForm');
  const modalTitle = document.getElementById('modalTitle');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnCancelModal = document.getElementById('btnCancelModal');
  const btnAddRoute = document.getElementById('btnAddRoute');
  const routeIdInput = document.getElementById('routeId');

  let editingRouteId = null;

  // --- TAB NAVIGATION ---
  tabItems.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active from all tabs
      tabItems.forEach(t => t.classList.remove('active'));
      // Add active to current
      tab.classList.add('active');

      // Hide all panels
      panels.forEach(p => p.classList.remove('active'));
      // Show target panel
      const targetPanelId = tab.getAttribute('data-target');
      document.getElementById(targetPanelId).classList.add('active');

      // Refresh data
      refreshData();
    });
  });

  // --- MODAL UTILITIES ---
  function openRouteModal(mode = 'add', route = null) {
    routeModal.classList.add('active');
    if (mode === 'edit' && route) {
      modalTitle.textContent = 'Edit Route Details';
      routeIdInput.value = route.id;
      document.getElementById('routeNumber').value = route.routeNumber;
      document.getElementById('source').value = route.source;
      document.getElementById('destination').value = route.destination;
      document.getElementById('fare').value = route.fare;
      document.getElementById('duration').value = route.duration;
      document.getElementById('status').value = route.status;
      editingRouteId = route.id;
    } else {
      modalTitle.textContent = 'Create New Transit Route';
      routeForm.reset();
      routeIdInput.value = '';
      editingRouteId = null;
    }
  }

  function closeRouteModal() {
    routeModal.classList.remove('active');
    routeForm.reset();
    editingRouteId = null;
  }

  if (btnAddRoute) btnAddRoute.addEventListener('click', () => openRouteModal('add'));
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeRouteModal);
  if (btnCancelModal) btnCancelModal.addEventListener('click', closeRouteModal);

  // Close modal when clicking outside content card
  routeModal.addEventListener('click', (e) => {
    if (e.target === routeModal) closeRouteModal();
  });

  // --- LOAD & REFRESH DATA ---
  function refreshData() {
    loadDashboardStats();
    loadUsersList();
    loadRoutesList();
    loadBookingsList();
  }

  // 1. Dashboard Metrics
  function loadDashboardStats() {
    const users = db.get('users');
    const routes = db.get('routes');
    const bookings = db.get('bookings');

    // Total active users (exclude admins)
    const clientCount = users.filter(u => u.role !== 'admin').length;
    
    // Revenue from completed or active bookings
    const revenue = bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.fare, 0);

    statUsers.textContent = clientCount;
    statRoutes.textContent = routes.length;
    statBookings.textContent = bookings.length;
    statRevenue.textContent = `₹${revenue.toFixed(2)}`;
  }

  // 2. Users Management
  function loadUsersList() {
    const users = db.get('users').filter(u => u.role !== 'admin');
    usersTableBody.innerHTML = '';

    if (users.length === 0) {
      usersTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No users registered yet.</td></tr>';
      return;
    }

    users.forEach(user => {
      const tr = document.createElement('tr');
      const isSuspended = user.status === 'suspended';
      const toggleActionText = isSuspended ? 'Activate' : 'Suspend';
      const actionClass = isSuspended ? 'btn-success' : 'btn-danger';

      tr.innerHTML = `
        <td><strong>${user.name}</strong></td>
        <td>${user.email}</td>
        <td>${user.phone}</td>
        <td>${user.joinedDate}</td>
        <td>
          <span class="ticket-status-badge ${isSuspended ? 'badge-cancelled' : 'badge-active'}">${user.status}</span>
        </td>
        <td>
          <div class="table-actions">
            <button class="btn-table-action ${isSuspended ? 'edit' : 'delete'}" onclick="toggleUserStatus('${user.id}')">${toggleActionText}</button>
            <button class="btn-table-action delete" onclick="deleteUser('${user.id}')">Delete</button>
          </div>
        </td>
      `;
      usersTableBody.appendChild(tr);
    });
  }

  // 3. Routes Management
  function loadRoutesList() {
    const routes = db.get('routes');
    routesTableBody.innerHTML = '';

    if (routes.length === 0) {
      routesTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No routes defined.</td></tr>';
      return;
    }

    routes.forEach(route => {
      const tr = document.createElement('tr');
      const isActive = route.status === 'active';

      tr.innerHTML = `
        <td><strong>${route.routeNumber}</strong></td>
        <td>${route.source}</td>
        <td>${route.destination}</td>
        <td>₹${route.fare.toFixed(2)}</td>
        <td>${route.duration}</td>
        <td>
          <span class="ticket-status-badge ${isActive ? 'badge-active' : 'badge-expired'}">${route.status}</span>
        </td>
        <td>
          <div class="table-actions">
            <button class="btn-table-action edit" onclick="editRoutePrompt('${route.id}')">Edit</button>
            <button class="btn-table-action delete" onclick="deleteRoute('${route.id}')">Delete</button>
          </div>
        </td>
      `;
      routesTableBody.appendChild(tr);
    });
  }

  // 4. Bookings Management
  function loadBookingsList() {
    const bookings = db.get('bookings');
    const routes = db.get('routes');
    const users = db.get('users');
    
    bookingsTableBody.innerHTML = '';

    if (bookings.length === 0) {
      bookingsTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No pass bookings recorded.</td></tr>';
      return;
    }

    // Sort bookings (newest first)
    const sortedBookings = [...bookings].sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));

    sortedBookings.forEach(booking => {
      const route = routes.find(r => r.id === booking.routeId) || { routeNumber: 'N/A', source: 'Deleted', destination: 'Route' };
      const user = users.find(u => u.id === booking.userId) || { name: 'Deleted User' };

      const tr = document.createElement('tr');
      const statusClass = `badge-${booking.status}`;
      
      const cancelAction = booking.status === 'active' 
        ? `<button class="btn-table-action delete" onclick="adminCancelBooking('${booking.id}')">Cancel Pass</button>` 
        : '-';

      tr.innerHTML = `
        <td><code style="font-size:0.75rem;">${booking.id}</code></td>
        <td>${user.name}${booking.age ? ` (${booking.gender.charAt(0)}, ${booking.age})` : ''}</td>
        <td><strong>${route.routeNumber}</strong> (${route.source} ➔ ${route.destination})</td>
        <td>${booking.passType}</td>
        <td>${booking.startDate} to ${booking.endDate}</td>
        <td>₹${booking.fare.toFixed(2)}</td>
        <td>
          <span class="ticket-status-badge ${statusClass}">${booking.status}</span>
        </td>
        <td>
          <div class="table-actions">
            ${cancelAction}
          </div>
        </td>
      `;
      bookingsTableBody.appendChild(tr);
    });
  }

  // --- CRUD ACTION HANDLERS (EXPOSED GLOBALLY) ---

  // 1. User Actions
  window.toggleUserStatus = function(userId) {
    const users = db.get('users');
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = user.status === 'active' ? 'suspended' : 'active';
      db.set('users', users);
      refreshData();
    }
  };

  window.deleteUser = function(userId) {
    if (confirm("Are you sure you want to permanently delete this user? All profile records will be lost.")) {
      const users = db.get('users');
      const updatedUsers = users.filter(u => u.id !== userId);
      db.set('users', updatedUsers);
      refreshData();
    }
  };

  // 2. Route Actions
  window.deleteRoute = function(routeId) {
    if (confirm("Deleting this route won't delete historical passenger bookings, but users won't be able to book this route anymore. Proceed?")) {
      const routes = db.get('routes');
      const updatedRoutes = routes.filter(r => r.id !== routeId);
      db.set('routes', updatedRoutes);
      refreshData();
    }
  };

  window.editRoutePrompt = function(routeId) {
    const routes = db.get('routes');
    const route = routes.find(r => r.id === routeId);
    if (route) {
      openRouteModal('edit', route);
    }
  };

  // Route Form Submit (Add/Edit)
  routeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const rId = routeIdInput.value;
    const routeNumber = document.getElementById('routeNumber').value.trim();
    const source = document.getElementById('source').value.trim();
    const destination = document.getElementById('destination').value.trim();
    const fare = parseFloat(document.getElementById('fare').value);
    const duration = document.getElementById('duration').value.trim();
    const status = document.getElementById('status').value;

    if (!routeNumber || !source || !destination || isNaN(fare) || !duration) {
      alert("Please fill in all form details accurately.");
      return;
    }

    const routes = db.get('routes');

    if (rId) {
      // Edit mode
      const route = routes.find(r => r.id === rId);
      if (route) {
        route.routeNumber = routeNumber;
        route.source = source;
        route.destination = destination;
        route.fare = fare;
        route.duration = duration;
        route.status = status;
      }
    } else {
      // Add mode
      // Prevent duplicate route numbers
      const duplicate = routes.some(r => r.routeNumber.toLowerCase() === routeNumber.toLowerCase());
      if (duplicate) {
        alert("A transit route with this Route Number already exists.");
        return;
      }

      const newRoute = {
        id: 'r' + (routes.length + 1) + '-' + Math.floor(Math.random()*100),
        routeNumber,
        source,
        destination,
        fare,
        duration,
        status
      };
      routes.push(newRoute);
    }

    db.set('routes', routes);
    closeRouteModal();
    refreshData();
  });

  // 3. Booking Actions
  window.adminCancelBooking = function(bookingId) {
    if (confirm("Are you sure you want to cancel this bus pass? The user will immediately see this status update.")) {
      const bookings = db.get('bookings');
      const booking = bookings.find(b => b.id === bookingId);
      if (booking) {
        booking.status = 'cancelled';
        db.set('bookings', bookings);
        refreshData();
      }
    }
  };

  // Initial load
  refreshData();
});
