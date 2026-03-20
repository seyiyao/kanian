// =======================================================
// 📂 Enterprise Drawer Controller (CSP Safe)
// =======================================================

(function () {

    const drawerRootId = 'drawer-root';
  
    function getRoot() {
      return document.getElementById(drawerRootId);
    }
  
    async function openDrawer(url) {
      try {
        const res = await fetch(url, {
          headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
  
        if (!res.ok) throw new Error('Drawer load failed');
  
        const html = await res.text();
        getRoot().innerHTML = html;
  
        document.addEventListener('keydown', escHandler);
  
      } catch (err) {
        console.error('Drawer error:', err);
      }
    }
  
    function closeDrawer() {
      const root = getRoot();
      if (!root) return;
  
      root.innerHTML = '';
      document.removeEventListener('keydown', escHandler);
    }
  
    function escHandler(e) {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    }
  
    async function handleDrawerSubmit(form) {
      try {
    
        const formData = new URLSearchParams(new FormData(form));
    
        const res = await fetch(form.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        });
    
        if (res.redirected) {
          closeDrawer();
          window.location.reload();
        } else {
          const html = await res.text();
          getRoot().innerHTML = html;
        }
    
      } catch (err) {
        console.error('Submit error:', err);
      }
    }
  
    // 🔹 Drawer Open (data attribute)
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-drawer-url]');
      if (!btn) return;
  
      openDrawer(btn.dataset.drawerUrl);
    });
  
    // 🔹 Drawer Close (data attribute)
    document.addEventListener('click', function (e) {
      if (e.target.matches('[data-drawer-close]') ||
          e.target.closest('[data-drawer-close]')) {
        closeDrawer();
      }
    });
  
    // 🔹 Form Submit (delegation)
    document.addEventListener('submit', function (e) {
      const form = e.target.closest('[data-drawer-form]');
      if (!form) return;
  
      e.preventDefault();
      handleDrawerSubmit(form);
    });
  
  })();