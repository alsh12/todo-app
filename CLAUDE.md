# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the apps

**Backend** (Flask, port 5000):
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python app.py
```

**Frontend** (Vue CLI dev server, port 8080):
```bash
cd frontend
npm install
npm run serve   # development with hot-reload
npm run build   # production build
npm run lint    # ESLint
```

Both must be running concurrently for the integrated app to work.

## Architecture

Two completely separate apps connected over HTTP:

```
frontend/ (Vue 2 SPA)          backend/ (Flask)
  vue.config.js proxy  ──────►  app.py  ──► todos_db (dict, in-memory)
  /api/* → :5000
```

The `vue.config.js` dev-server proxy rewrites all `/api/*` requests to `http://localhost:5000`, so the frontend never hardcodes `localhost:5000` in components. In production, set `VUE_APP_API_URL` in `frontend/.env`.

## Backend data model

All state lives in `todos_db`, a plain Python `dict` keyed by UUID string. There is no persistence — data is lost on restart. The todo shape is:

```json
{ "id": "uuid", "title": "...", "description": "...", "priority": "low|medium|high",
  "completed": false, "created_at": "ISO8601Z", "updated_at": "ISO8601Z|null" }
```

Validation rules enforced by the API: title 3–100 chars, description 0–500 chars, priority must be one of `VALID_PRIORITIES`. The same constraints are mirrored in the frontend (`vee-validate` rules on `TodoForm`).

## Frontend architecture

**State flow**: All API calls go through Vuex actions → mutations → state. Components never call `axios` directly — they use `mapActions('todos', [...])` and `mapGetters('todos', [...])`. The store module is at `src/store/modules/todos.js` and is namespaced (`todos/`).

**Mixin**: `src/mixins/todoMixin.js` is mixed into `TodoItem`, `TodoForm`, and `Home`. It provides display helpers (`getPriorityVariant`, `getPriorityLabel`, `formatDate`, `truncateText`, `buildSorter`) and the `priorityOptions` computed. Add new shared display logic here rather than duplicating across components.

**Validation**: Rules are registered once in `src/plugins/vee-validate.js`. To add a new rule, import it from `vee-validate/dist/rules` and call `extend()` there. In templates, wrap forms with `<ValidationObserver ref="observer">` and each field with `<ValidationProvider rules="...">`. Always call `this.$refs.observer.validate()` before submitting and `this.$refs.observer.reset()` on modal close.

**Component responsibilities**:
- `Home.vue` — owns filter state, modal visibility, and dispatches Vuex actions. It is the only place that calls `deleteTodo`, `createTodo`, `updateTodo`.
- `TodoList.vue` — pure presentational; receives `todos` prop, emits `edit`/`delete`/`toggle` up to `Home`.
- `TodoItem.vue` — single card, uses `todoMixin` for formatting, emits same three events.
- `TodoForm.vue` — controlled modal; driven by `visible` prop and `todo` prop (null = add, object = edit). Emits `save` with form data and `cancel` on close.

## Adding a new API field

1. Add it to the `todo` dict in `app.py` (`create_todo` and `update_todo`).
2. Add the field to `form` in `TodoForm.vue` (`blankForm()` and the `todo` watcher).
3. Add a `<ValidationProvider>` block in `TodoForm.vue` template if validation is needed.
4. Register any new vee-validate rule in `src/plugins/vee-validate.js`.
