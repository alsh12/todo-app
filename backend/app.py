from flask import Flask, jsonify, request
from flask_cors import CORS
import uuid
from datetime import datetime, timezone

app = Flask(__name__)
CORS(app)

# In-memory database: dict keyed by todo id
todos_db = {}

VALID_PRIORITIES = {'low', 'medium', 'high'}


def now_iso():
    return datetime.now(timezone.utc).isoformat()


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'todos_count': len(todos_db)})


@app.route('/api/todos', methods=['GET'])
def get_todos():
    todos = sorted(todos_db.values(), key=lambda x: x['created_at'], reverse=True)
    return jsonify(todos)


@app.route('/api/todos/<todo_id>', methods=['GET'])
def get_todo(todo_id):
    todo = todos_db.get(todo_id)
    if not todo:
        return jsonify({'error': 'Todo not found'}), 404
    return jsonify(todo)


@app.route('/api/todos', methods=['POST'])
def create_todo():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'Request body must be JSON'}), 400

    title = (data.get('title') or '').strip()
    if not title:
        return jsonify({'error': 'Title is required'}), 400
    if len(title) < 3:
        return jsonify({'error': 'Title must be at least 3 characters'}), 400
    if len(title) > 100:
        return jsonify({'error': 'Title must be at most 100 characters'}), 400

    description = (data.get('description') or '').strip()
    if len(description) > 500:
        return jsonify({'error': 'Description must be at most 500 characters'}), 400

    priority = data.get('priority', 'medium')
    if priority not in VALID_PRIORITIES:
        return jsonify({'error': f'Priority must be one of: {", ".join(VALID_PRIORITIES)}'}), 400

    todo_id = str(uuid.uuid4())
    todo = {
        'id': todo_id,
        'title': title,
        'description': description,
        'priority': priority,
        'completed': False,
        'created_at': now_iso(),
        'updated_at': None,
    }
    todos_db[todo_id] = todo
    return jsonify(todo), 201


@app.route('/api/todos/<todo_id>', methods=['PUT'])
def update_todo(todo_id):
    todo = todos_db.get(todo_id)
    if not todo:
        return jsonify({'error': 'Todo not found'}), 404

    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'Request body must be JSON'}), 400

    if 'title' in data:
        title = (data['title'] or '').strip()
        if not title:
            return jsonify({'error': 'Title is required'}), 400
        if len(title) < 3:
            return jsonify({'error': 'Title must be at least 3 characters'}), 400
        if len(title) > 100:
            return jsonify({'error': 'Title must be at most 100 characters'}), 400
        todo['title'] = title

    if 'description' in data:
        description = (data['description'] or '').strip()
        if len(description) > 500:
            return jsonify({'error': 'Description must be at most 500 characters'}), 400
        todo['description'] = description

    if 'priority' in data:
        if data['priority'] not in VALID_PRIORITIES:
            return jsonify({'error': f'Priority must be one of: {", ".join(VALID_PRIORITIES)}'}), 400
        todo['priority'] = data['priority']

    if 'completed' in data:
        todo['completed'] = bool(data['completed'])

    todo['updated_at'] = now_iso()
    return jsonify(todo)


@app.route('/api/todos/<todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    todo = todos_db.get(todo_id)
    if not todo:
        return jsonify({'error': 'Todo not found'}), 404
    del todos_db[todo_id]
    return jsonify({'message': 'Todo deleted successfully'})


@app.route('/api/todos/<todo_id>/toggle', methods=['PATCH'])
def toggle_todo(todo_id):
    todo = todos_db.get(todo_id)
    if not todo:
        return jsonify({'error': 'Todo not found'}), 404
    todo['completed'] = not todo['completed']
    todo['updated_at'] = now_iso()
    return jsonify(todo)


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
