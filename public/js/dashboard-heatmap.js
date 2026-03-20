document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('heatmap');
    if (!canvas || typeof Chart === 'undefined') return;
  
    const ctx = canvas.getContext('2d');
  
    try {
      const raw = JSON.parse(canvas.dataset.heatmap || '[]');
  
      const map = {};
      raw.forEach(d => map[d.day] = d.count);
  
      const labels = [];
      const values = [];
  
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0,10);
  
        labels.push(
          d.toLocaleDateString('de-DE', {
            weekday: 'short',
            day: '2-digit',
            month: '2-digit'
          })
        );
  
        values.push(map[key] || 0);
      }
  
      new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            data: values,
            tension: 0.35,
            fill: true,
            pointRadius: 5,
            pointHoverRadius: 7
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 1 }
            }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });
  
    } catch (err) {
      console.error('Heatmap init failed:', err);
    }
  });
  