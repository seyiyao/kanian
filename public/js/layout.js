document.addEventListener('DOMContentLoaded', () => {
    const layout = document.querySelector('.app-layout');
    const toggle = document.getElementById('sidebarToggle');
  
    if (!layout || !toggle) return;
  
    // Zustand laden
    const collapsed = localStorage.getItem('sidebar-collapsed') === 'true';
    if (collapsed) {
      layout.classList.add('collapsed');
    }
  
    toggle.addEventListener('click', () => {
      layout.classList.toggle('collapsed');
  
      const isCollapsed = layout.classList.contains('collapsed');
      localStorage.setItem('sidebar-collapsed', isCollapsed);
    });
  });
   