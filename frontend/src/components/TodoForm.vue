<template>
  <b-modal
    :visible="visible"
    :title="isEditing ? 'Edit Task' : 'Add New Task'"
    ok-title="Save"
    cancel-title="Cancel"
    centered
    no-close-on-backdrop
    @ok.prevent="handleOk"
    @hidden="onHidden"
  >
    <ValidationObserver ref="observer">
      <b-form @submit.prevent>
        <!-- Title -->
        <ValidationProvider
          v-slot="{ errors }"
          name="Title"
          rules="required|min:3|max:100"
          immediate
        >
          <b-form-group label="Title *" label-for="title">
            <b-form-input
              id="title"
              v-model.trim="form.title"
              :state="errors.length ? false : form.title ? true : null"
              placeholder="What needs to be done?"
              autofocus
            />
            <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
          </b-form-group>
        </ValidationProvider>

        <!-- Description -->
        <ValidationProvider
          v-slot="{ errors }"
          name="Description"
          rules="max:500"
        >
          <b-form-group label="Description" label-for="description">
            <b-form-textarea
              id="description"
              v-model.trim="form.description"
              :state="errors.length ? false : null"
              rows="3"
              max-rows="6"
              placeholder="Optional details…"
            />
            <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
            <b-form-text>{{ form.description.length }} / 500</b-form-text>
          </b-form-group>
        </ValidationProvider>

        <!-- Priority -->
        <ValidationProvider
          v-slot="{ errors }"
          name="Priority"
          rules="required|oneOf:low,medium,high"
        >
          <b-form-group label="Priority *" label-for="priority">
            <b-form-select
              id="priority"
              v-model="form.priority"
              :options="prioritySelectOptions"
              :state="errors.length ? false : null"
            />
            <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
          </b-form-group>
        </ValidationProvider>

        <!-- Completed (edit only) -->
        <b-form-group v-if="isEditing" label="Status">
          <b-form-checkbox v-model="form.completed" switch>
            {{ form.completed ? 'Completed' : 'Pending' }}
          </b-form-checkbox>
        </b-form-group>
      </b-form>
    </ValidationObserver>
  </b-modal>
</template>

<script>
import { todoMixin } from '../mixins/todoMixin'

export default {
  name: 'TodoForm',
  mixins: [todoMixin],

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    todo: {
      type: Object,
      default: null
    }
  },

  emits: ['save', 'cancel'],

  data() {
    return {
      form: this.blankForm()
    }
  },

  computed: {
    isEditing() {
      return !!this.todo
    },

    prioritySelectOptions() {
      return [
        { value: null, text: '— Select priority —', disabled: true },
        ...this.priorityOptions
      ]
    }
  },

  watch: {
    // Populate form when a todo is passed for editing, or reset for new
    todo: {
      immediate: true,
      handler(val) {
        this.form = val
          ? {
              title: val.title,
              description: val.description || '',
              priority: val.priority,
              completed: val.completed
            }
          : this.blankForm()
      }
    }
  },

  methods: {
    blankForm() {
      return { title: '', description: '', priority: 'medium', completed: false }
    },

    async handleOk() {
      const valid = await this.$refs.observer.validate()
      if (!valid) return
      this.$emit('save', { ...this.form })
    },

    onHidden() {
      this.$refs.observer && this.$refs.observer.reset()
      this.form = this.blankForm()
      this.$emit('cancel')
    }
  }
}
</script>
