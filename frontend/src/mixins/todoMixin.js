// Shared helpers used across TodoItem, TodoForm, and Home components
export const todoMixin = {
  computed: {
    priorityOptions() {
      return [
        { value: 'low', text: 'Low' },
        { value: 'medium', text: 'Medium' },
        { value: 'high', text: 'High' }
      ]
    }
  },

  methods: {
    // Returns a Bootstrap variant string for a priority level
    getPriorityVariant(priority) {
      const map = { high: 'danger', medium: 'warning', low: 'success' }
      return map[priority] || 'secondary'
    },

    // Capitalises the first letter of a priority string
    getPriorityLabel(priority) {
      if (!priority) return ''
      return priority.charAt(0).toUpperCase() + priority.slice(1)
    },

    // Formats an ISO date string into a human-readable local date/time
    formatDate(dateStr) {
      if (!dateStr) return '—'
      return new Date(dateStr).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },

    // Truncates long text for compact display
    truncateText(text, maxLength = 80) {
      if (!text || text.length <= maxLength) return text || ''
      return text.slice(0, maxLength) + '…'
    },

    // Returns a sort comparator for a given field and direction
    buildSorter(field, direction = 'asc') {
      return (a, b) => {
        const valA = a[field] || ''
        const valB = b[field] || ''
        const cmp = valA < valB ? -1 : valA > valB ? 1 : 0
        return direction === 'asc' ? cmp : -cmp
      }
    }
  }
}
