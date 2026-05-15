import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

const state = () => ({
  todos: [],
  loading: false,
  error: null
})

const getters = {
  allTodos: (state) => state.todos,
  completedTodos: (state) => state.todos.filter((t) => t.completed),
  pendingTodos: (state) => state.todos.filter((t) => !t.completed),
  todoById: (state) => (id) => state.todos.find((t) => t.id === id),
  todosByPriority: (state) => (priority) =>
    state.todos.filter((t) => t.priority === priority),
  isLoading: (state) => state.loading,
  errorMessage: (state) => state.error,
  totalCount: (state) => state.todos.length,
  completedCount: (state) => state.todos.filter((t) => t.completed).length,
  pendingCount: (state) => state.todos.filter((t) => !t.completed).length
}

const mutations = {
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  },
  SET_TODOS(state, todos) {
    state.todos = todos
  },
  ADD_TODO(state, todo) {
    state.todos.unshift(todo)
  },
  UPDATE_TODO(state, updated) {
    const idx = state.todos.findIndex((t) => t.id === updated.id)
    if (idx !== -1) {
      state.todos.splice(idx, 1, updated)
    }
  },
  REMOVE_TODO(state, id) {
    state.todos = state.todos.filter((t) => t.id !== id)
  }
}

const actions = {
  async fetchTodos({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const { data } = await axios.get(`${API_URL}/todos`)
      commit('SET_TODOS', data)
    } catch (err) {
      commit('SET_ERROR', err.response?.data?.error || 'Failed to load todos')
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createTodo({ commit }, payload) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const { data } = await axios.post(`${API_URL}/todos`, payload)
      commit('ADD_TODO', data)
      return data
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create todo'
      commit('SET_ERROR', msg)
      throw new Error(msg)
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async updateTodo({ commit }, { id, ...payload }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const { data } = await axios.put(`${API_URL}/todos/${id}`, payload)
      commit('UPDATE_TODO', data)
      return data
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update todo'
      commit('SET_ERROR', msg)
      throw new Error(msg)
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async deleteTodo({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      await axios.delete(`${API_URL}/todos/${id}`)
      commit('REMOVE_TODO', id)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to delete todo'
      commit('SET_ERROR', msg)
      throw new Error(msg)
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async toggleTodo({ commit }, id) {
    commit('SET_ERROR', null)
    try {
      const { data } = await axios.patch(`${API_URL}/todos/${id}/toggle`)
      commit('UPDATE_TODO', data)
      return data
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to toggle todo'
      commit('SET_ERROR', msg)
      throw new Error(msg)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
