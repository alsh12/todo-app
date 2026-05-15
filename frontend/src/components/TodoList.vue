<template>
  <div>
    <!-- Loading spinner -->
    <div v-if="loading" class="text-center py-5">
      <b-spinner variant="primary" label="Loading..." />
      <p class="text-muted mt-2">Loading tasks…</p>
    </div>

    <!-- Empty state -->
    <b-card
      v-else-if="todos.length === 0"
      class="text-center border-0 shadow-sm py-5"
    >
      <b-icon icon="inbox" font-scale="3" class="text-muted mb-3" />
      <p class="text-muted mb-0">No tasks found. Add one above!</p>
    </b-card>

    <!-- Task cards -->
    <transition-group v-else name="list" tag="div">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        class="mb-3"
        @edit="$emit('edit', todo)"
        @delete="$emit('delete', todo)"
        @toggle="$emit('toggle', todo.id)"
      />
    </transition-group>
  </div>
</template>

<script>
import TodoItem from './TodoItem.vue'

export default {
  name: 'TodoList',
  components: { TodoItem },
  props: {
    todos: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['edit', 'delete', 'toggle']
}
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter,
.list-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
