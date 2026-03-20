document.addEventListener('DOMContentLoaded', () => {

    const addBtn = document.getElementById('addFrageBtn');
    const container = document.getElementById('fragenContainer');
  
    if (!addBtn || !container) return;
  
    // AnswerSets kommen als JSON aus data-attribut
    const answerSetsRaw = document.getElementById('answerSetsData')?.dataset.sets;
    const answerSets = answerSetsRaw ? JSON.parse(answerSetsRaw) : [];
  
    function buildAnswerSetOptions() {
      return `
        <option value="" disabled selected>
          -- Antwortset auswählen --
        </option>
        ${answerSets.map(set => `
          <option value="${set.key}">
            ${set.label} (v${set.version})
          </option>
        `).join('')}
      `;
    }
  
    addBtn.addEventListener('click', () => {
  
      const div = document.createElement('div');
      div.className = 'card p-3 mb-3';
  
      div.innerHTML = `
        <div class="mb-2">
          <label>Fragetext</label>
          <input type="text" name="frage[]" class="form-control" required>
        </div>
  
        <div class="mb-2">
          <label>Beschreibung</label>
          <input type="text" name="beschreibung[]" class="form-control">
        </div>
  
        <div class="mb-2">
          <label>Antwortset</label>
          <select name="answer_set_key[]" class="form-select" required>
            ${buildAnswerSetOptions()}
          </select>
        </div>
  
        <div class="form-check">
          <input class="form-check-input"
                 type="checkbox"
                 name="pflichtfeld[]"
                 value="1">
          <label class="form-check-label">Pflichtfeld</label>
        </div>
  
        <button type="button"
                class="btn btn-sm btn-danger mt-2 remove-btn">
          Entfernen
        </button>
      `;
  
      container.appendChild(div);
    });
  
    container.addEventListener('click', e => {
      if (e.target.classList.contains('remove-btn')) {
        e.target.closest('.card')?.remove();
      }
    });
  
  });