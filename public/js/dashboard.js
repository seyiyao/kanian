document.addEventListener('DOMContentLoaded', async () => {
  // Aufgaben-Daten abrufen und Diagramm erstellen
  const tasksResponse = await fetch('/api/tasks');
  const tasks = await tasksResponse.json();
  const taskLabels = tasks.map((task) => task.title);
  const taskData = tasks.map((task) => (task.status === 'erledigt' ? 1 : 0));

  const tasksCtx = document.getElementById('tasksChart').getContext('2d');
  new Chart(tasksCtx, {
    type: 'bar',
    data: {
      labels: taskLabels,
      datasets: [
        {
          label: 'Erledigte Aufgaben',
          data: taskData,
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1
        }
      ]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });

  // Begehungs-Daten abrufen und Diagramm erstellen
  const inspectionsResponse = await fetch('/api/inspections');
  const inspections = await inspectionsResponse.json();
  const inspectionLabels = inspections.map((inspection) => inspection.type);
  const inspectionData = inspections.map((inspection) =>
    inspection.status === 'abgeschlossen' ? 1 : 0
  );

  const inspectionsCtx = document.getElementById('inspectionsChart').getContext('2d');
  new Chart(inspectionsCtx, {
    type: 'pie',
    data: {
      labels: inspectionLabels,
      datasets: [
        {
          label: 'Abgeschlossene Begehungen',
          data: inspectionData,
          backgroundColor: [
            'rgba(255, 99, 132, 0.2)',
            'rgba(54, 162, 235, 0.2)',
            'rgba(255, 206, 86, 0.2)',
            'rgba(75, 192, 192, 0.2)'
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 1
        }
      ]
    }
  });
});
