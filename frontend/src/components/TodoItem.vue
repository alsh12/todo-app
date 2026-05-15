<template>
  <b-card
    class="border-0 shadow-sm todo-card"
    :class="{ 'todo-card--done': todo.completed }"
    no-body
  >
    <b-card-body class="d-flex align-items-start py-3 px-4">
      <!-- Completion toggle -->
      <b-form-checkbox
        :checked="todo.completed"
        class="mt-1 mr-3"
        size="lg"
        @change="$emit('toggle')"
      />

      <!-- Content -->
      <div class="flex-grow-1 min-width-0">
        <div class="d-flex align-items-center flex-wrap mb-1">
          <span
            class="font-weight-bold mr-2"
            :class="todo.completed ? 'text-muted text-decoration-line-through' : 'text-dark'"
          >
            {{ todo.title }}
          </span>
          <b-badge :variant="getPriorityVariant(todo.priority)" class="mr-1">
            {{ getPriorityLabel(todo.priority) }}
          </b-badge>
          <b-badge v-if="todo.completed" variant="secondary">Done</b-badge>
        </div>

        <p
          v-if="todo.description"
          class="text-muted small mb-1"
          :title="todo.description"
        >
          {{ truncateText(todo.description) }}
        </p>

        <small class="text-muted">
          <b-icon icon="clock" class="mr-1" />
          Created {{ formatDate(todo.created_at) }}
          <span v-if="todo.updated_at" class="ml-2">
            · Updated {{ formatDate(todo.updated_at) }}
          </span>
        </small>
      </div>

      <!-- Actions -->
      <div class="ml-3 d-flex align-items-center">
        <b-button
          variant="outline-primary"
          size="sm"
          class="mr-2"
          title="Edit"
          @click="$emit('edit')"
        >
          <b-icon icon="pencil" />
        </b-button>
        <b-button
          variant="outline-danger"
          size="sm"
          title="Delete"
          @click="$emit('delete')"
        >
          <b-icon icon="trash" />
        </b-button>
      </div>
    </b-card-body>

    <!-- Priority colour bar -->
    <div class="priority-bar" :class="`bg-${getPriorityVariant(todo.priority)}`" />
  </b-card>
</template>

<script>
import { todoMixin } from '../mixins/todoMixin'

export default {
  name: 'TodoItem',
  mixins: [todoMixin],
  props: {
    todo: {
      type: Object,
      required: true
    }
  },
  emits: ['edit', 'delete', 'toggle']
}
</script>

<style scoped>
.todo-card {
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.todo-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}
.todo-card--done {
  opacity: 0.7;
}
.priority-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
}
.text-decoration-line-through {
  text-decoration: line-through;
}
.min-width-0 {
  min-width: 0;
}
</style>
