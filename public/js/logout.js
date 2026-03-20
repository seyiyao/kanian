'use strict';

/**
 * KANIAN Auto Logout Security
 * Enterprise Safe Version
 */

let warningTimeout;
let logoutTimeout;
let countdownInterval;

const WARNING_TIME = 14 * 60 * 1000; // 14 Minuten
const LOGOUT_TIME = 15 * 60 * 1000;  // 15 Minuten

function resetTimer() {

  clearTimeout(warningTimeout);
  clearTimeout(logoutTimeout);
  clearInterval(countdownInterval);

  warningTimeout = setTimeout(showWarning, WARNING_TIME);
  logoutTimeout = setTimeout(forceLogout, LOGOUT_TIME);

}

function showWarning() {

  const modal = document.getElementById('inactivityModal');
  const countdown = document.getElementById('logoutCountdown');

  if (!modal || !countdown) return;

  modal.style.display = 'flex';

  let seconds = 60;
  countdown.textContent = seconds;

  countdownInterval = setInterval(() => {

    seconds--;
    countdown.textContent = seconds;

    if (seconds <= 0) {
      clearInterval(countdownInterval);
    }

  }, 1000);

}

function hideWarning() {

  const modal = document.getElementById('inactivityModal');

  if (modal) {
    modal.style.display = 'none';
  }

  clearInterval(countdownInterval);

}

function forceLogout() {

  window.location.href = '/auth/login';

}

/**
 * Aktiv bleiben Button
 */
window.stayLoggedIn = function () {

  resetTimer();
  hideWarning();

  // Session serverseitig verlängern
  fetch('/ping', {
    method: 'GET',
    credentials: 'same-origin'
  }).catch(() => {});

};

/**
 * Aktivitäts-Events
 */
['click','mousemove','keydown','scroll','touchstart'].forEach(event => {

  document.addEventListener(event, resetTimer, true);

});

/**
 * Initialisierung
 */
document.addEventListener('DOMContentLoaded', () => {
  resetTimer();
});