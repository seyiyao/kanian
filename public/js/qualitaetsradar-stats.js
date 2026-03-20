// ======================================================
// 📊 Qualitaetsradar – Stats Charts (Enterprise Clean)
// ======================================================

(function () {

    if (!window.KANIAN_STATS) return;
  
    const { antwortStats = [], sessionStats = [] } = window.KANIAN_STATS;
  
    // =====================================================
    // 🌍 Antwort-Übersetzung
    // =====================================================
  
    function translateAnswer(answer) {
      if (!answer) return '—';
  
      const MAP = {
        yes: 'Ja',
        no: 'Nein',
        partial: 'Teilweise',
        na: 'Nicht zutreffend'
      };
  
      const key = String(answer).trim().toLowerCase();
      return MAP[key] || answer;
    }
  
    // =====================================================
    // 🎨 Farben
    // =====================================================
  
    const ANSWER_COLORS = {
      'Ja': '#1a73e8',
      'Nein': '#d93025',
      'Teilweise': '#f9ab00',
      'Nicht zutreffend': '#5f6368'
    };
  
    const FALLBACK_COLORS = [
      '#1a73e8',
      '#34a853',
      '#fbbc04',
      '#ea4335',
      '#9334e6',
      '#12b5cb'
    ];
  
    function colorForLabel(label, index) {
      return ANSWER_COLORS[label]
        || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
    }
  
    // =====================================================
    // 📈 Zeitverlauf – Dynamische Monatsrange
    // =====================================================
  
    function monthKey(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      return `${y}-${m}`;
    }
  
    const sessionMap = {};
    let minDate = null;
  
    sessionStats.forEach(r => {
      if (!r.monat) return;
  
      const d = new Date(r.monat);
      if (isNaN(d)) return;
  
      const key = monthKey(d);
      sessionMap[key] = Number(r.anzahl) || 0;
  
      const normalized = new Date(d.getFullYear(), d.getMonth(), 1);
  
      if (!minDate || normalized < minDate) {
        minDate = normalized;
      }
    });
  
    const sessionCanvas = document.getElementById('sessionChart');
  
    if (sessionCanvas && minDate) {
  
      const labels = [];
      const values = [];
  
      const now = new Date();
      let cursor = new Date(minDate);
  
      const MAX_MONTHS = 24;   // 🔒 SaaS Limit
      let monthCount = 0;
      
      while (cursor <= now && monthCount < MAX_MONTHS) {
      
        const key = monthKey(cursor);
      
        labels.push(
          cursor.toLocaleDateString('de-DE', {
            month: 'short',
            year: 'numeric'
          })
        );
      
        values.push(sessionMap[key] || 0);
      
        cursor.setMonth(cursor.getMonth() + 1);
        monthCount++; // 🔥 WICHTIG
      }
  
      new Chart(sessionCanvas, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            data: values,
            tension: 0.3,
            fill: true,
            borderWidth: 2,
            pointRadius: 4,
            borderColor: '#1a73e8',
            backgroundColor: 'rgba(26,115,232,0.15)'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1,
                precision: 0
              }
            },
            x: {
              grid: { display: false }
            }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });
    }
  
    // =====================================================
    // 🧠 Antworten → Prüfbereich → Frage
    // =====================================================
  
    const container = document.getElementById('fragenCharts');
    if (!container || !antwortStats.length) return;
  
    const kategorienMap = {};
  
    antwortStats.forEach(r => {
      const kat = r.pruefbereich || 'Ohne Prüfbereich';
  
      if (!kategorienMap[kat]) {
        kategorienMap[kat] = {};
      }
  
      if (!kategorienMap[kat][r.frage]) {
        kategorienMap[kat][r.frage] = [];
      }
  
      kategorienMap[kat][r.frage].push(r);
    });
  
    Object.entries(kategorienMap).forEach(([kategorie, fragen], kIdx) => {
  
      container.insertAdjacentHTML(
        'beforeend',
        `<div class="col-12">
          <h5 class="mt-4 mb-3 text-primary">${kategorie}</h5>
        </div>`
      );
  
      Object.entries(fragen).forEach(([frage, rows], idx) => {
  
        const counts = {};
  
        rows.forEach(r => {
          const label = translateAnswer(r.antwort);
          counts[label] = (counts[label] || 0) + (Number(r.anzahl) || 0);
        });
  
        const labels = Object.keys(counts);
        const values = Object.values(counts);
  
        const id = `chart-${kIdx}-${idx}`;
  
        container.insertAdjacentHTML(
          'beforeend',
          `<div class="col-md-6">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <h6>${frage}</h6>
                <canvas id="${id}" height="200"></canvas>
              </div>
            </div>
          </div>`
        );
  
        new Chart(document.getElementById(id), {
          type: labels.length <= 6 ? 'pie' : 'bar',
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor: labels.map((l, i) => colorForLabel(l, i))
            }]
          },
          options: {
            plugins: {
              legend: { position: 'top' }
            }
          }
        });
      });
    });
  
  })();