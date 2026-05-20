const state = {
  token: localStorage.getItem('courtreserveToken'),
  user: JSON.parse(localStorage.getItem('courtreserveUser') || 'null'),
  reservations: []
};

const authView = document.querySelector('#authView');
const dashboardView = document.querySelector('#dashboardView');
const loginForm = document.querySelector('#loginForm');
const registerForm = document.querySelector('#registerForm');
const reservationForm = document.querySelector('#reservationForm');
const reservationList = document.querySelector('#reservationList');
const searchInput = document.querySelector('#searchInput');
const message = document.querySelector('#message');
const welcomeText = document.querySelector('#welcomeText');
const saveButton = document.querySelector('#saveButton');
const cancelEditButton = document.querySelector('#cancelEditButton');

function showMessage(text) {
  message.textContent = text;
  message.classList.remove('hidden');
  setTimeout(() => message.classList.add('hidden'), 3200);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${state.token}`
  };
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error((data.errors || ['Request failed.']).join(' '));
  }
  return data;
}

function setSession(user, token) {
  state.user = user;
  state.token = token;
  localStorage.setItem('courtreserveUser', JSON.stringify(user));
  localStorage.setItem('courtreserveToken', token);
  renderSession();
}

function clearSession() {
  state.user = null;
  state.token = null;
  state.reservations = [];
  localStorage.removeItem('courtreserveUser');
  localStorage.removeItem('courtreserveToken');
  renderSession();
}

function renderSession() {
  const loggedIn = Boolean(state.token);
  authView.classList.toggle('hidden', loggedIn);
  dashboardView.classList.toggle('hidden', !loggedIn);
  welcomeText.textContent = state.user ? `Welcome, ${state.user.name}` : 'Welcome';

  if (loggedIn) {
    loadReservations();
  }
}

function reservationPayload(form) {
  return {
    fieldName: form.fieldName.value.trim(),
    sportType: form.sportType.value.trim(),
    reservationDate: form.reservationDate.value,
    startTime: form.startTime.value,
    endTime: form.endTime.value,
    playerCount: Number(form.playerCount.value),
    status: form.status.value,
    notes: form.notes.value.trim()
  };
}

function validateReservationClient(payload) {
  if (!payload.fieldName || !payload.sportType || !payload.reservationDate) {
    return 'Field, sport, and date are required.';
  }
  if (!payload.startTime || !payload.endTime || payload.startTime >= payload.endTime) {
    return 'End time must be later than start time.';
  }
  if (!Number.isInteger(payload.playerCount) || payload.playerCount < 1 || payload.playerCount > 40) {
    return 'Player count must be between 1 and 40.';
  }
  return '';
}

async function loadReservations() {
  const search = encodeURIComponent(searchInput.value.trim());
  const data = await apiRequest(`/api/reservations?search=${search}`, {
    headers: authHeaders()
  });
  state.reservations = data.reservations;
  renderReservations();
}

function renderReservations() {
  if (state.reservations.length === 0) {
    reservationList.innerHTML = '<p class="panel">No reservations found.</p>';
    return;
  }

  reservationList.innerHTML = state.reservations.map((reservation) => `
    <article class="reservation-card">
      <div>
        <h3>${escapeHtml(reservation.fieldName)}</h3>
        <p class="reservation-meta">
          <span class="badge">${escapeHtml(reservation.status)}</span>
          <span>${escapeHtml(reservation.sportType)}</span>
          <span>${escapeHtml(reservation.reservationDate)}</span>
          <span>${escapeHtml(reservation.startTime)} - ${escapeHtml(reservation.endTime)}</span>
          <span>${escapeHtml(reservation.playerCount)} players</span>
        </p>
        ${reservation.notes ? `<p>${escapeHtml(reservation.notes)}</p>` : ''}
      </div>
      <div class="card-actions">
        <button class="secondary" data-action="edit" data-id="${reservation.id}">Edit</button>
        <button class="danger" data-action="delete" data-id="${reservation.id}">Delete</button>
      </div>
    </article>
  `).join('');
}

document.querySelectorAll('[data-auth-tab]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-auth-tab]').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    const showLogin = button.dataset.authTab === 'login';
    loginForm.classList.toggle('hidden', !showLogin);
    registerForm.classList.toggle('hidden', showLogin);
  });
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: loginForm.email.value,
        password: loginForm.password.value
      })
    });
    setSession(data.user, data.token);
    showMessage('Login successful.');
  } catch (error) {
    showMessage(error.message);
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: registerForm.name.value,
        email: registerForm.email.value,
        password: registerForm.password.value
      })
    });
    setSession(data.user, data.token);
    showMessage('Account created.');
  } catch (error) {
    showMessage(error.message);
  }
});

reservationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = reservationPayload(reservationForm);
  const validationError = validateReservationClient(payload);

  if (validationError) {
    showMessage(validationError);
    return;
  }

  const id = reservationForm.id.value;
  const url = id ? `/api/reservations/${id}` : '/api/reservations';
  const method = id ? 'PUT' : 'POST';

  try {
    await apiRequest(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    reservationForm.reset();
    reservationForm.id.value = '';
    saveButton.textContent = 'Save Reservation';
    cancelEditButton.classList.add('hidden');
    await loadReservations();
    showMessage(id ? 'Reservation updated.' : 'Reservation created.');
  } catch (error) {
    showMessage(error.message);
  }
});

reservationList.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const reservation = state.reservations.find((item) => item.id === Number(button.dataset.id));
  if (!reservation) return;

  if (button.dataset.action === 'edit') {
    reservationForm.id.value = reservation.id;
    reservationForm.fieldName.value = reservation.fieldName;
    reservationForm.sportType.value = reservation.sportType;
    reservationForm.reservationDate.value = reservation.reservationDate;
    reservationForm.startTime.value = reservation.startTime;
    reservationForm.endTime.value = reservation.endTime;
    reservationForm.playerCount.value = reservation.playerCount;
    reservationForm.status.value = reservation.status;
    reservationForm.notes.value = reservation.notes;
    saveButton.textContent = 'Update Reservation';
    cancelEditButton.classList.remove('hidden');
    reservationForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (confirm('Delete this reservation?')) {
    try {
      await apiRequest(`/api/reservations/${reservation.id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      await loadReservations();
      showMessage('Reservation deleted.');
    } catch (error) {
      showMessage(error.message);
    }
  }
});

cancelEditButton.addEventListener('click', () => {
  reservationForm.reset();
  reservationForm.id.value = '';
  saveButton.textContent = 'Save Reservation';
  cancelEditButton.classList.add('hidden');
});

searchInput.addEventListener('input', () => {
  loadReservations().catch((error) => showMessage(error.message));
});

document.querySelector('#logoutButton').addEventListener('click', clearSession);

renderSession();
