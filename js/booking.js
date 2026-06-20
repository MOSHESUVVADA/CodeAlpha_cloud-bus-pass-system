/**
  Cloud-Based Bus Pass System - Booking & Passes Script
  Handles route rendering, dynamic fare calculations, duplicate prevention, and digital ticket rendering.
*/

document.addEventListener('DOMContentLoaded', () => {
  const currentUser = getCurrentUser();
  const routeSelect = document.getElementById('routeSelect');
  const passTypeSelect = document.getElementById('passTypeSelect');
  const startDateInput = document.getElementById('startDate');
  const bookingForm = document.getElementById('bookingForm');
  const alertContainer = document.getElementById('alertContainer');
  
  // Summary UI elements
  const summaryRouteName = document.getElementById('summaryRouteName');
  const summaryPassType = document.getElementById('summaryPassType');
  const summaryValidity = document.getElementById('summaryValidity');
  const summaryFare = document.getElementById('summaryFare');

  // Page check
  const isBookingPage = !!bookingForm;
  const isMyPassesPage = !!document.getElementById('passesContainer');

  // Helper to show alerts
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

  // Date utilities
  function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  function formatDate(date) {
    return date.toISOString().split('T')[0];
  }

  function getPassDurationDays(passType) {
    switch (passType) {
      case 'Daily': return 0; // expires end of the same day (1 day total)
      case 'Weekly': return 6; // 7 days total
      case 'Monthly': return 29; // 30 days total
      case 'Quarterly': return 89; // 90 days total
      default: return 0;
    }
  }

  function getPassDiscountMultiplier(passType) {
    switch (passType) {
      case 'Daily': return 1;
      case 'Weekly': return 7 * 0.90;    // 10% discount
      case 'Monthly': return 30 * 0.80;   // 20% discount
      case 'Quarterly': return 90 * 0.70; // 30% discount
      default: return 1;
    }
  }

  // --- BOOKING PAGE LOGIC ---
  if (isBookingPage && currentUser) {
    let routes = db.get('routes').filter(r => r.status === 'active');
    if (routes.length === 0) {
      routes = DEFAULT_ROUTES.filter(r => r.status === 'active');
    }
    function populateRoutes(filterText = '') {
      routeSelect.innerHTML = '<option value="">-- Choose Route --</option>';
      const filtered = routes.filter(route => {
        const searchString = `${route.routeNumber} ${route.source} ${route.destination}`.toLowerCase();
        return searchString.includes(filterText.toLowerCase());
      });
      filtered.forEach(route => {
        const option = document.createElement('option');
        option.value = route.id;
        option.textContent = `${route.routeNumber} : ${route.source} ➔ ${route.destination} (₹${route.fare.toFixed(2)})`;
        routeSelect.appendChild(option);
      });
    }

    // Initial populate
    populateRoutes();

    // ---- LIVE SEARCH SUGGESTIONS ----
    const routeSearch = document.getElementById('routeSearch');
    const suggestionBox = document.getElementById('routeSuggestions');
    let highlightedIndex = -1;

    function closeSuggestions() {
      suggestionBox.innerHTML = '';
      suggestionBox.classList.remove('active');
      highlightedIndex = -1;
    }

    function selectSuggestion(route) {
      // Fill the search box with a readable label
      routeSearch.value = `${route.routeNumber} : ${route.source} ➔ ${route.destination}`;
      // Reset dropdown to all routes so the route.id can be found & selected
      populateRoutes('');
      routeSelect.value = route.id;
      closeSuggestions();
      updateBookingSummary();
    }

    function renderSuggestions(filterText) {
      suggestionBox.innerHTML = '';
      highlightedIndex = -1;

      if (!filterText.trim()) {
        closeSuggestions();
        return;
      }

      const query = filterText.toLowerCase();
      const matches = routes.filter(r => {
        const haystack = `${r.routeNumber} ${r.source} ${r.destination}`.toLowerCase();
        return haystack.includes(query);
      }).slice(0, 8); // max 8 suggestions

      if (matches.length === 0) {
        suggestionBox.innerHTML = `<div class="suggestion-no-results">😔 No routes found for "<strong>${filterText}</strong>"</div>`;
        suggestionBox.classList.add('active');
        return;
      }

      matches.forEach((route, idx) => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.dataset.idx = idx;
        item.innerHTML = `
          <span class="suggestion-badge">${route.routeNumber}</span>
          <div class="suggestion-route-text">
            <strong>${route.source} ➔ ${route.destination}</strong>
            <span>${route.busType || 'Express'} &bull; ${route.distance || '—'} km</span>
          </div>
          <span class="suggestion-fare">₹${route.fare.toFixed(0)}</span>
        `;
        item.addEventListener('mousedown', (e) => {
          e.preventDefault(); // prevent input blur before click fires
          selectSuggestion(route);
        });
        suggestionBox.appendChild(item);
      });

      suggestionBox.classList.add('active');
    }

    function updateHighlight(items) {
      items.forEach((el, i) => el.classList.toggle('highlighted', i === highlightedIndex));
    }

    if (routeSearch) {
      routeSearch.addEventListener('input', (e) => {
        renderSuggestions(e.target.value);
        populateRoutes(e.target.value);
        updateBookingSummary();
      });

      routeSearch.addEventListener('keydown', (e) => {
        const items = [...suggestionBox.querySelectorAll('.suggestion-item')];
        if (!items.length) return;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          highlightedIndex = Math.min(highlightedIndex + 1, items.length - 1);
          updateHighlight(items);
          items[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          highlightedIndex = Math.max(highlightedIndex - 1, 0);
          updateHighlight(items);
          items[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter') {
          if (highlightedIndex >= 0 && items[highlightedIndex]) {
            e.preventDefault();
            items[highlightedIndex].dispatchEvent(new MouseEvent('mousedown'));
          }
        } else if (e.key === 'Escape') {
          closeSuggestions();
        }
      });

      // Close suggestions when clicking outside
      document.addEventListener('click', (e) => {
        if (!routeSearch.contains(e.target) && !suggestionBox.contains(e.target)) {
          closeSuggestions();
        }
      });

      routeSearch.addEventListener('focus', (e) => {
        if (e.target.value.trim()) renderSuggestions(e.target.value);
      });
    }


    // Dynamic OTP Mock variables
    let generatedOtp = null;
    let isMobileVerified = false;
    const btnSendOTP = document.getElementById('btnSendOTP');
    const btnVerifyOTP = document.getElementById('btnVerifyOTP');
    const otpSection = document.getElementById('otpSection');
    const otpInput = document.getElementById('otp');
    const otpHint = document.getElementById('otpHint');
    const mobileInput = document.getElementById('mobile');
    const insuranceSelect = document.getElementById('insurance');
    const btnSubmitBooking = document.getElementById('btnSubmitBooking');
    const summaryBaseFare = document.getElementById('summaryBaseFare');
    const summaryInsuranceFare = document.getElementById('summaryInsuranceFare');

    // Default start date is today
    const today = new Date();
    startDateInput.value = formatDate(today);
    startDateInput.min = formatDate(today);

    // OTP Send Handler
    if (btnSendOTP) {
      btnSendOTP.addEventListener('click', () => {
        const mobile = mobileInput.value.trim();
        if (!/^[0-9]{10}$/.test(mobile)) {
          showAlert('Please enter a valid 10-digit mobile number.', 'danger');
          return;
        }

        generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
        otpSection.style.display = 'block';
        otpHint.innerHTML = `💬 Mock SMS: Verification code sent to +91 ${mobile}. Code is <strong>${generatedOtp}</strong>`;
        showAlert('OTP Code sent successfully!', 'success');
      });
    }

    // OTP Verify Handler
    if (btnVerifyOTP) {
      btnVerifyOTP.addEventListener('click', () => {
        const userOtp = otpInput.value.trim();
        if (userOtp === generatedOtp) {
          isMobileVerified = true;
          mobileInput.disabled = true;
          btnSendOTP.disabled = true;
          otpInput.disabled = true;
          btnVerifyOTP.disabled = true;
          btnVerifyOTP.textContent = 'Verified ✓';
          btnVerifyOTP.classList.remove('btn-secondary');
          btnVerifyOTP.classList.add('btn-success');
          otpHint.innerHTML = '✅ Mobile number verified successfully!';
          btnSubmitBooking.disabled = false;
          btnSubmitBooking.textContent = 'Proceed to Payment';
          showAlert('Mobile verification complete. You can now proceed to payment.', 'success');
        } else {
          showAlert('Invalid OTP. Please enter the correct code shown in the hint.', 'danger');
        }
      });
    }

    // Dynamic calculator
    function updateBookingSummary() {
      const routeId = routeSelect.value;
      const passType = passTypeSelect.value;
      const startDateStr = startDateInput.value;
      const insuranceType = insuranceSelect.value;

      if (!routeId || !passType || !startDateStr) {
        summaryRouteName.textContent = 'Not Selected';
        summaryPassType.textContent = 'Not Selected';
        summaryValidity.textContent = 'N/A';
        summaryBaseFare.textContent = '₹0.00';
        summaryInsuranceFare.textContent = '₹0.00';
        summaryFare.textContent = '₹0.00';
        return;
      }

      const route = routes.find(r => r.id === routeId);
      const startDate = new Date(startDateStr);
      const durationDays = getPassDurationDays(passType);
      const endDate = addDays(startDate, durationDays);
      
      const multiplier = getPassDiscountMultiplier(passType);
      const baseFareVal = route.fare * multiplier;
      
      // Calculate insurance
      const daysCount = durationDays + 1;
      let insuranceRate = 0;
      if (insuranceType === 'basic') insuranceRate = 10;
      else if (insuranceType === 'comprehensive') insuranceRate = 25;
      const insuranceFareVal = insuranceRate * daysCount;
      const totalFare = baseFareVal + insuranceFareVal;

      // Update UI Summary
      summaryRouteName.textContent = `${route.routeNumber} (${route.source} ➔ ${route.destination})`;
      summaryPassType.textContent = passType;
      summaryValidity.textContent = `${formatDate(startDate)} to ${formatDate(endDate)} (${daysCount} Days)`;
      summaryBaseFare.textContent = `₹${baseFareVal.toFixed(2)}`;
      summaryInsuranceFare.textContent = `₹${insuranceFareVal.toFixed(2)}`;
      summaryFare.textContent = `₹${totalFare.toFixed(2)}`;
    }

    // Event listeners
    routeSelect.addEventListener('change', updateBookingSummary);
    passTypeSelect.addEventListener('change', updateBookingSummary);
    startDateInput.addEventListener('change', updateBookingSummary);
    insuranceSelect.addEventListener('change', updateBookingSummary);

    // --- PAYMENT GATEWAY MODAL LOGIC ---
    const paymentModal = document.getElementById('paymentModal');
    const btnCancelPayment = document.getElementById('btnCancelPayment');
    const btnCompletePayment = document.getElementById('btnCompletePayment');
    const paymentAmount = document.getElementById('paymentAmount');
    const paymentRoute = document.getElementById('paymentRoute');
    const paymentMethodTabs = document.querySelectorAll('.payment-method-tab');
    const upiFormView = document.getElementById('upiFormView');
    const cardFormView = document.getElementById('cardFormView');
    const paymentProcessingView = document.getElementById('paymentProcessingView');
    
    let selectedPaymentMethod = 'phonepe';
    let bookingDataCache = null;

    // Tab Switching
    paymentMethodTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        paymentMethodTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedPaymentMethod = tab.dataset.method;

        if (['phonepe', 'gpay', 'paytm'].includes(selectedPaymentMethod)) {
          upiFormView.style.display = 'block';
          cardFormView.style.display = 'none';
        } else {
          upiFormView.style.display = 'none';
          cardFormView.style.display = 'block';
        }
      });
    });

    if (btnCancelPayment) {
      btnCancelPayment.addEventListener('click', () => {
        paymentModal.style.display = 'none';
      });
    }

    // Form submission triggers payment instead of direct booking
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!isMobileVerified) {
        showAlert('Please verify your mobile number with OTP first.', 'danger');
        return;
      }

      const routeId = routeSelect.value;
      const passType = passTypeSelect.value;
      const startDateStr = startDateInput.value;
      const ageVal = document.getElementById('age').value;
      const genderVal = document.getElementById('gender').value;

      if (!routeId || !passType || !startDateStr || !ageVal || !genderVal) {
        showAlert('Please complete all form fields.');
        return;
      }

      const age = parseInt(ageVal);
      if (isNaN(age) || age < 5 || age > 110) {
        showAlert('Please enter a valid age between 5 and 110.');
        return;
      }

      const selectedRoute = routes.find(r => r.id === routeId);
      const startDate = new Date(startDateStr);
      const durationDays = getPassDurationDays(passType);
      const endDate = addDays(startDate, durationDays);
      const endDateStr = formatDate(endDate);

      // Check for overlapping bookings (Prevent duplicate bookings)
      const allBookings = db.get('bookings');
      const todayStr = formatDate(new Date());
      allBookings.forEach(b => {
        if (b.status === 'active' && b.endDate < todayStr) {
          b.status = 'expired';
        }
      });
      db.set('bookings', allBookings);

      const duplicate = allBookings.find(b => 
        b.userId === currentUser.id &&
        b.routeId === routeId &&
        b.status === 'active' &&
        startDateStr <= b.endDate &&
        endDateStr >= b.startDate
      );

      if (duplicate) {
        showAlert(`Duplicate Booking Blocked! You already have an active pass for route ${selectedRoute.routeNumber} from ${duplicate.startDate} to ${duplicate.endDate}.`, 'warning');
        return;
      }

      // Calculate Total Fare
      const multiplier = getPassDiscountMultiplier(passType);
      const baseFareVal = selectedRoute.fare * multiplier;
      
      const insuranceType = insuranceSelect.value;
      const daysCount = durationDays + 1;
      let insuranceRate = 0;
      if (insuranceType === 'basic') insuranceRate = 10;
      else if (insuranceType === 'comprehensive') insuranceRate = 25;
      const insuranceFareVal = insuranceRate * daysCount;
      const totalFare = baseFareVal + insuranceFareVal;

      // Cache booking data for finalization
      bookingDataCache = {
        routeId,
        passType,
        startDateStr,
        endDateStr,
        age,
        genderVal,
        totalFare,
        insuranceType,
        selectedRoute
      };

      // Open Payment Modal
      paymentAmount.textContent = `₹${totalFare.toFixed(2)}`;
      paymentRoute.textContent = `${selectedRoute.routeNumber}: ${selectedRoute.source} ➔ ${selectedRoute.destination}`;
      paymentModal.style.display = 'flex';
    });

    // Complete payment handler
    if (btnCompletePayment) {
      btnCompletePayment.addEventListener('click', () => {
        // Simple form validation for payment inputs
        if (['phonepe', 'gpay', 'paytm'].includes(selectedPaymentMethod)) {
          const upiId = document.getElementById('upiId').value.trim();
          if (upiId === '' && !document.getElementById('upiId').placeholder) {
            alert('Please enter a UPI ID or scan the QR Code.');
            return;
          }
        } else {
          const cardNum = document.getElementById('cardNumber').value.trim();
          const cardExp = document.getElementById('cardExpiry').value.trim();
          const cardCvv = document.getElementById('cardCvv').value.trim();
          if (cardNum.length < 15 || cardExp.length < 5 || cardCvv.length < 3) {
            alert('Please enter valid credit/debit card credentials.');
            return;
          }
        }

        // Show Processing View
        upiFormView.style.display = 'none';
        cardFormView.style.display = 'none';
        paymentProcessingView.style.display = 'block';
        btnCompletePayment.style.display = 'none';

        setTimeout(() => {
          // Generate Pass ID
          const timestamp = new Date().getTime().toString().slice(-4);
          const randomVal = Math.floor(1000 + Math.random() * 9000);
          const passId = `PASS-${formatDate(new Date(bookingDataCache.startDateStr)).replace(/-/g, '')}-${timestamp}-${randomVal}`;

          // Create Booking
          const newBooking = {
            id: passId,
            userId: currentUser.id,
            routeId: bookingDataCache.routeId,
            passType: bookingDataCache.passType,
            startDate: bookingDataCache.startDateStr,
            endDate: bookingDataCache.endDateStr,
            age: bookingDataCache.age,
            gender: bookingDataCache.genderVal,
            fare: parseFloat(bookingDataCache.totalFare.toFixed(2)),
            insuranceType: bookingDataCache.insuranceType,
            paymentMethod: selectedPaymentMethod,
            transactionId: `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`,
            status: 'active',
            bookedAt: new Date().toISOString()
          };

          const allBookings = db.get('bookings');
          allBookings.push(newBooking);
          db.set('bookings', allBookings);

          paymentModal.style.display = 'none';
          showAlert('Payment Successful! Bus Pass Booked.', 'success');
          
          setTimeout(() => {
            window.location.href = 'mypasses.html';
          }, 1500);
        }, 2000);
      });
    }
  }

  // --- MY PASSES PAGE LOGIC ---
  if (isMyPassesPage && currentUser) {
    const passesContainer = document.getElementById('passesContainer');
    const filterButtons = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';

    // Helper: Dynamic Barcode SVG Generation
    function generateBarcodeSvg(passId) {
      const code = passId.replace(/[^A-Z0-9]/g, ''); // alphanumeric only
      let bars = '';
      let x = 10;
      for (let i = 0; i < code.length; i++) {
        const charCode = code.charCodeAt(i);
        const thickness = (charCode % 4) + 1; // 1 to 4px
        const spacing = (charCode % 3) + 2;   // 2 to 4px
        bars += `<rect x="${x}" y="5" width="${thickness}" height="30" fill="var(--text-primary)" />`;
        x += thickness + spacing;
      }
      return `
        <svg class="barcode-svg" viewBox="0 0 ${x + 10} 40" width="100%" height="40" xmlns="http://www.w3.org/2000/svg">
          ${bars}
        </svg>
      `;
    }

    function renderPasses() {
      const bookings = db.get('bookings');
      const routes = db.get('routes');
      
      const todayStr = formatDate(new Date());

      // Filter and auto-expire
      const userBookings = bookings.filter(b => b.userId === currentUser.id);
      
      // Auto-expire check
      let updated = false;
      userBookings.forEach(b => {
        if (b.status === 'active' && b.endDate < todayStr) {
          b.status = 'expired';
          // Find reference in global list and update
          const globalRef = bookings.find(gb => gb.id === b.id);
          if (globalRef) globalRef.status = 'expired';
          updated = true;
        }
      });
      if (updated) {
        db.set('bookings', bookings);
      }

      // Filter based on active tab
      const filteredBookings = userBookings.filter(b => {
        if (currentFilter === 'all') return true;
        return b.status === currentFilter;
      });

      // Sort bookings (newest first)
      filteredBookings.sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));

      if (filteredBookings.length === 0) {
        passesContainer.innerHTML = `
          <div class="no-passes-placeholder glass-panel">
            <svg class="no-passes-icon" viewBox="0 0 24 24"><path d="M18 6H6c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-2 10H8v-2h8v2zm0-4H8V8h8v4z"/></svg>
            <p>No bus passes found in this category.</p>
            ${currentFilter === 'all' ? '<a href="booking.html" class="btn btn-primary" style="margin-top: 1.5rem;">Book Your First Pass</a>' : ''}
          </div>
        `;
        return;
      }

      passesContainer.innerHTML = '';
      filteredBookings.forEach(booking => {
        const route = routes.find(r => r.id === booking.routeId) || {
          routeNumber: 'N/A', source: 'Unknown', destination: 'Unknown'
        };

        const statusClass = `badge-${booking.status}`;
        const cancelBtnHtml = booking.status === 'active' 
          ? `<button class="btn btn-danger btn-table-action" onclick="cancelPass('${booking.id}')">Cancel Pass</button>` 
          : '';

        const card = document.createElement('div');
        card.className = 'ticket-card';
        card.innerHTML = `
          <div class="ticket-main">
            <div class="ticket-header">
              <div class="ticket-brand">
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M4 16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v8zm14-8h-3v3h3V8zm0 5h-3v3h3v-3zM9 8H6v3h3V8zm0 5H6v3h3v-3z"/></svg>
                CLOUDBUS TRANSIT
              </div>
              <div class="ticket-pass-id">${booking.id}</div>
            </div>

            <div class="ticket-route">
              <div class="route-stop">
                <span class="route-city">${route.source}</span>
                <span class="route-label">Source</span>
              </div>
              <div class="route-connector">
                <div class="route-line"></div>
                <svg class="route-icon-mid" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 10V7h-2v5H8l4 4 4-4h-3z"/></svg>
              </div>
              <div class="route-stop" style="text-align: right;">
                <span class="route-city">${route.destination}</span>
                <span class="route-label">Destination</span>
              </div>
            </div>

            <div class="ticket-details">
               <div class="ticket-detail-item">
                 <span class="ticket-detail-label">Passenger</span>
                 <span class="ticket-detail-value">${currentUser.name}${booking.age ? ` (${booking.gender.charAt(0)}, ${booking.age})` : ''}</span>
               </div>
              <div class="ticket-detail-item">
                <span class="ticket-detail-label">Pass Type</span>
                <span class="ticket-detail-value">${booking.passType}</span>
              </div>
              <div class="ticket-detail-item">
                <span class="ticket-detail-label">Valid From</span>
                <span class="ticket-detail-value">${booking.startDate}</span>
              </div>
              <div class="ticket-detail-item">
                <span class="ticket-detail-label">Valid Until</span>
                <span class="ticket-detail-value">${booking.endDate}</span>
              </div>
              <div class="ticket-detail-item">
                <span class="ticket-detail-label">Insurance</span>
                <span class="ticket-detail-value">${booking.insuranceType === 'none' || !booking.insuranceType ? 'None' : (booking.insuranceType === 'basic' ? 'Basic (₹10/d)' : 'Premium (₹25/d)')}</span>
              </div>
              <div class="ticket-detail-item">
                <span class="ticket-detail-label">Payment</span>
                <span class="ticket-detail-value">${booking.paymentMethod ? booking.paymentMethod.toUpperCase() : 'CASH'}</span>
              </div>
            </div>
          </div>

          <div class="ticket-stub">
            <span class="ticket-status-badge ${statusClass}">${booking.status}</span>
            
            <div class="ticket-barcode">
              ${generateBarcodeSvg(booking.id)}
              <span class="barcode-text">${booking.id.split('-').pop()}</span>
            </div>

            <div class="stub-fare">₹${booking.fare.toFixed(2)}</div>
            
            <div class="ticket-actions">
              ${cancelBtnHtml}
            </div>
          </div>
        `;
        passesContainer.appendChild(card);
      });
    }

    // Filter Buttons click handler
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        filterButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderPasses();
      });
    });

    // Cancel Pass handler attached to global window object
    window.cancelPass = function(bookingId) {
      if (confirm("Are you sure you want to cancel this bus pass? A refund will be initiated according to policy terms.")) {
        const bookings = db.get('bookings');
        const booking = bookings.find(b => b.id === bookingId);
        if (booking && booking.status === 'active') {
          booking.status = 'cancelled';
          db.set('bookings', bookings);
          renderPasses();
        }
      }
    };

    // Initial render
    renderPasses();
  }
});
