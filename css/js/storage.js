/* ============================================================
   storage.js — работа с localStorage, SHA-256, сессия
   ============================================================ */

const LS_USERS = 'chitalka_users_v1';
const LS_SESSION = 'chitalka_session_v1';
const LS_KEY = 'chitalka_state_v10';
const LS_VOICES = 'chitalka_my_voices_v1';

/* SHA-256 через Web Crypto API */
async function sha256(text) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/* Пользователи */
function loadUsers() {
  try {
    const raw = localStorage.getItem(LS_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}

/* Сессия */
function getSession() {
  try {
    const raw = localStorage.getItem(LS_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function saveSession(email) {
  localStorage.setItem(LS_SESSION, JSON.stringify({ email, ts: Date.now() }));
}

function clearSession() {
  localStorage.removeItem(LS_SESSION);
}

/* Валидация */
function isValidEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function isValidNick(s) {
  return /^[a-zA-Zа-яА-Я0-9_-]{3,20}$/.test(s);
}

function genCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* Состояние читалки (на пользователя) */
function saveUserState(currentUser, state) {
  if (!currentUser) return;
  try {
    localStorage.setItem(LS_KEY + '_' + currentUser.email, JSON.stringify(state));
  } catch (e) {}
}

function loadUserState(currentUser) {
  if (!currentUser) return null;
  try {
    const raw = localStorage.getItem(LS_KEY + '_' + currentUser.email);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function clearUserState(currentUser) {
  if (!currentUser) return;
  localStorage.removeItem(LS_KEY + '_' + currentUser.email);
}

/* Записи голоса (на пользователя) */
function saveUserVoices(currentUser, voices) {
  if (!currentUser) return;
  try {
    localStorage.setItem(LS_VOICES + '_' + currentUser.email, JSON.stringify(voices));
  } catch (e) {
    throw new Error('Не удалось сохранить: возможно, превышен лимит localStorage');
  }
}

function loadUserVoices(currentUser) {
  if (!currentUser) return [];
  try {
    const raw = localStorage.getItem(LS_VOICES + '_' + currentUser.email);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
