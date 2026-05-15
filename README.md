# TodoList App

Full-stack todo application — Vue 2 frontend + Flask backend.

## Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | Vue 2, Vuex 3, vee-validate 3, Bootstrap-Vue 2  |
| Backend   | Flask 3, flask-cors, in-memory dict store       |
| HTTP      | Axios (proxied via `vue.config.js` in dev)      |

---

## Project Structure

```
todolist_app/
├── backend/
│   ├── app.py            # Flask API
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── main.js
    │   ├── App.vue
    │   ├── plugins/
    │   │   └── vee-validate.js   # Rule registration
    │   ├── store/
    │   │   ├── index.js
    │   │   └── modules/todos.js  # Vuex module (CRUD actions)
    │   ├── mixins/
    │   │   └── todoMixin.js      # Shared helpers (priority, date, truncate)
    │   ├── views/
    │   │   └── Home.vue          # Filters, stats, modal orchestration
    │   └── components/
    │       ├── TodoList.vue      # Renders list + empty/loading states
    │       ├── TodoItem.vue      # Single card (uses mixin)
    │       └── TodoForm.vue      # vee-validate modal form
    ├── package.json
    └── vue.config.js     # Dev proxy → Flask on :5000
```

---

## Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Flask listens on **http://localhost:5000**.

### API Endpoints

| Method | Path                          | Description            |
|--------|-------------------------------|------------------------|
| GET    | `/api/todos`                  | List all todos         |
| GET    | `/api/todos/<id>`             | Get single todo        |
| POST   | `/api/todos`                  | Create todo            |
| PUT    | `/api/todos/<id>`             | Update todo            |
| DELETE | `/api/todos/<id>`             | Delete todo            |
| PATCH  | `/api/todos/<id>/toggle`      | Toggle completed flag  |
| GET    | `/api/health`                 | Health check           |

### Todo payload schema

```json
{
  "title":       "string (3–100 chars, required)",
  "description": "string (0–500 chars, optional)",
  "priority":    "low | medium | high"
}
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run serve
```

App is available at **http://localhost:8080**.  
All `/api/*` requests are proxied to Flask automatically.

---

## Key Design Decisions

- **Vuex module** (`todos`) is namespaced; all API calls live in actions.
- **todoMixin** is shared by `TodoItem`, `TodoForm`, and `Home` — provides `getPriorityVariant`, `getPriorityLabel`, `formatDate`, `truncateText`, `buildSorter`, and the `priorityOptions` computed.
- **vee-validate 3** rules (`required`, `min`, `max`, `oneOf`) are registered in `plugins/vee-validate.js` and applied via `<ValidationObserver>` + `<ValidationProvider>` in `TodoForm`.
- The dev server proxy in `vue.config.js` avoids CORS issues during development.
