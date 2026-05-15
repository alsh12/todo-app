<template>
  <div>
    <!-- Stats row -->
    <b-row class="mb-4">
      <b-col cols="12" md="4" class="mb-2">
        <b-card class="text-center border-0 shadow-sm">
          <h2 class="display-5 font-weight-bold text-primary mb-0">{{ totalCount }}</h2>
          <p class="text-muted mb-0">Total Tasks</p>
        </b-card>
      </b-col>
      <b-col cols="12" md="4" class="mb-2">
        <b-card class="text-center border-0 shadow-sm">
          <h2 class="display-5 font-weight-bold text-warning mb-0">{{ pendingCount }}</h2>
          <p class="text-muted mb-0">Pending</p>
        </b-card>
      </b-col>
      <b-col cols="12" md="4" class="mb-2">
        <b-card class="text-center border-0 shadow-sm">
          <h2 class="display-5 font-weight-bold text-success mb-0">{{ completedCount }}</h2>
          <p class="text-muted mb-0">Completed</p>
        </b-card>
      </b-col>
    </b-row>

    <!-- Toolbar -->
    <b-card class="border-0 shadow-sm mb-4">
      <b-row align-v="center">
        <b-col cols="12" md="4" class="mb-2 mb-md-0">
          <b-button variant="primary" @click="openAddModal">
            <b-icon icon="plus-circle" class="mr-1" /> Add Task
          </b-button>
        </b-col>
        <b-col cols="12" md="4" class="mb-2 mb-md-0">
          <b-form-select v-model="filterStatus" :options="statusOptions" size="sm" />
        </b-col>
        <b-col cols="12" md="4">
          <b-form-select v-model="filterPriority" :options="priorityFilterOptions" size="sm" />
        </b-col>
      </b-row>
    </b-card>

    <!-- Error alert -->
    <b-alert v-if="errorMessage" variant="danger" show dismissible @dismissed="clearError">
      {{ errorMessage }}
    </b-alert>

    <!-- Todo list -->
    <TodoList
      :todos="filteredTodos"
      :loading="isLoading"
      @edit="openEditModal"
      @delete="confirmDelete"
      @toggle="onToggle"
    />

    <!-- Add / Edit modal -->
    <TodoForm
      :visible="showModal"
      :todo="editingTodo"
      @save="onSave"
      @cancel="closeModal"
    />

    <!-- Delete confirmation modal -->
    <b-modal
      v-model="showDeleteModal"
      title="Delete Task"
      ok-variant="danger"
      ok-title="Delete"
      cancel-title="Cancel"
      centered
      @ok="onDelete"
    >
      <p>Are you sure you want to delete <strong>{{ deletingTodo && deletingTodo.title }}</strong>?</p>
    </b-modal>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { todoMixin } from '../mixins/todoMixin'
import TodoList from '../components/TodoList.vue'
import TodoForm from '../components/TodoForm.vue'

export default {
  name: 'TodoHome',
  components: { TodoList, TodoForm },
  mixins: [todoMixin],

  data() {
    return {
      showModal: false,
      editingTodo: null,
      showDeleteModal: false,
      deletingTodo: null,
      filterStatus: 'all',
      filterPriority: 'all'
    }
  },

  computed: {
    ...mapGetters('todos', [
      'allTodos',
      'isLoading',
      'errorMessage',
      'totalCount',
      'completedCount',
      'pendingCount'
    ]),

    statusOptions() {
      return [
        { value: 'all', text: 'All Statuses' },
        { value: 'pending', text: 'Pending' },
        { value: 'completed', text: 'Completed' }
      ]
    },

    priorityFilterOptions() {
      return [
        { value: 'all', text: 'All Priorities' },
        ...this.priorityOptions
      ]
    },

    filteredTodos() {
      return this.allTodos
        .filter((t) => {
          if (this.filterStatus === 'pending') return !t.completed
          if (this.filterStatus === 'completed') return t.completed
          return true
        })
        .filter((t) => {
          if (this.filterPriority === 'all') return true
          return t.priority === this.filterPriority
        })
    }
  },

  created() {
    this.fetchTodos()
  },

  methods: {
    ...mapActions('todos', ['fetchTodos', 'createTodo', 'updateTodo', 'deleteTodo', 'toggleTodo']),

    openAddModal() {
      this.editingTodo = null
      this.showModal = true
    },

    openEditModal(todo) {
      this.editingTodo = { ...todo }
      this.showModal = true
    },

    closeModal() {
      this.showModal = false
      this.editingTodo = null
    },

    async onSave(formData) {
      try {
        if (this.editingTodo) {
          await this.updateTodo({ id: this.editingTodo.id, ...formData })
        } else {
          await this.createTodo(formData)
        }
        this.closeModal()
      } catch {
        // error is stored in Vuex state and shown via errorMessage
      }
    },

    confirmDelete(todo) {
      this.deletingTodo = todo
      this.showDeleteModal = true
    },

    async onDelete() {
      try {
        await this.deleteTodo(this.deletingTodo.id)
      } catch {
        // error shown via errorMessage
      } finally {
        this.deletingTodo = null
      }
    },

    async onToggle(id) {
      await this.toggleTodo(id)
    },

    clearError() {
      this.$store.commit('todos/SET_ERROR', null)
    }
  }
}
</script>
