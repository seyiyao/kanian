// 🌗 Dark Mode + Modal Handling – Enterprise-ready

const ModalManager = {
  formToSubmit: null,

  init() {
    const confirmBtn = document.getElementById('confirm-submit');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => this.handleConfirm());
    }
  },

  handleConfirm() {
    const input = document.getElementById('confirm-input')?.value.trim();
    const expected = document.getElementById('confirm-text')?.dataset.expected;
    if (input === expected && this.formToSubmit) {
      this.formToSubmit.submit();
    } else {
      alert('❌ Falsche Eingabe – Löschung abgebrochen.');
      this.close();
    }
  },

  open(title, formId) {
    const modal = document.getElementById('confirm-modal');
    const text = document.getElementById('confirm-text');
    const input = document.getElementById('confirm-input');

    if (modal && text && input) {
      modal.style.display = 'flex';
      text.textContent = `Zum Löschen, gib den Titel ein: "${title}"`;
      text.dataset.expected = title;
      input.value = '';
      this.formToSubmit = document.getElementById(formId);
      input.focus();
    }
  },

  close() {
    const modal = document.getElementById('confirm-modal');
    if (modal) modal.style.display = 'none';
    this.formToSubmit = null;
  }
};

function confirmDeletion(title, formId) {
  ModalManager.open(title, formId);
}

function closeModal() {
  ModalManager.close();
}

// 🌗 Theme Umschalter – robust & elegant
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const toggleBtn = document.querySelector('.btn-theme-toggle');
  const isAuthPage = document.body.classList.contains('auth-page');

  if (isAuthPage) {
    // Kein Dark Mode auf Auth-Seiten
    root.classList.remove('dark');
    localStorage.removeItem('theme');
    document.cookie = 'theme=light; path=/; max-age=31536000; SameSite=Lax';
    return;
  }

  // 🌞 Standard: Light Mode
  let savedTheme = localStorage.getItem('theme');

  if (savedTheme === 'dark') {
    root.classList.add('dark');
    toggleBtn?.classList.add('active');
  } else {
    root.classList.remove('dark');
    toggleBtn?.classList.remove('active');
    savedTheme = 'light'; // fallback setzen
  }

  document.cookie = `theme=${savedTheme}; path=/; max-age=31536000; SameSite=Lax`;

  // 🎛 Toggle-Logik
  toggleBtn?.addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    toggleBtn.classList.toggle('active', isDark);
    document.cookie = `theme=${isDark ? 'dark' : 'light'}; path=/; max-age=31536000; SameSite=Lax`;
  });
});

window.ModalManager = ModalManager;