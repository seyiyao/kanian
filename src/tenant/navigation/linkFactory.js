// 📁 src/tenant/navigation/linkFactory.js

module.exports = {
    tasks: {
      list: (query = '') => `/tasks/list${query}`,
      detail: id => `/tasks/${id}`,
      kanban: () => '/tasks/kanban',
      archive: () => '/tasks/archive'
    },
  
    begehungen: {
      grouped: (query = '') =>
        `/qualitaetsradar/actions/grouped${query}`,
  
      freigegeben: (query = '') =>
        `/qualitaetsradar/actions/freigegeben${query}`,
  
      stats: () =>
        '/qualitaetsradar/stats',
  
      session: uuid =>
        `/qualitaetsradar/session/${uuid}`
    }
  };
  