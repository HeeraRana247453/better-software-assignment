from flask import Flask, jsonify, request

app = Flask(__name__, static_folder="static", static_url_path="")

# In-memory data stores (for assessment/demo)
tasks = {}
comments = {}
next_task_id = 1
next_comment_id = 1


def get_next_task_id():
    global next_task_id
    task_id = next_task_id
    next_task_id += 1
    return task_id


def get_next_comment_id():
    global next_comment_id
    comment_id = next_comment_id
    next_comment_id += 1
    return comment_id


@app.route("/")
def index():
    # Serves frontend/dist/index.html (copied to backend/static in Docker)
    return app.send_static_file("index.html")


# ---------- TASKS CRUD ----------

@app.route("/api/tasks", methods=["GET"])
def list_tasks():
    return jsonify(list(tasks.values())), 200


@app.route("/api/tasks", methods=["POST"])
def create_task():
    data = request.get_json(silent=True) or {}

    title = data.get("title", "").strip()
    description = data.get("description", "").strip()

    if not title:
        return jsonify({"error": "title is required"}), 400

    task_id = get_next_task_id()
    task = {
        "id": task_id,
        "title": title,
        "description": description,
    }
    tasks[task_id] = task
    return jsonify(task), 201


@app.route("/api/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = tasks.get(task_id)
    if not task:
        return jsonify({"error": "task not found"}), 404
    return jsonify(task), 200


@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    task = tasks.get(task_id)
    if not task:
        return jsonify({"error": "task not found"}), 404

    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()

    if title:
        task["title"] = title
    if description:
        task["description"] = description

    tasks[task_id] = task
    return jsonify(task), 200


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    if task_id not in tasks:
        return jsonify({"error": "task not found"}), 404

    # Remove task
    del tasks[task_id]

    # Remove all related comments
    to_delete = [cid for cid, c in comments.items() if c["task_id"] == task_id]
    for cid in to_delete:
        del comments[cid]

    return jsonify({"message": "task deleted"}), 200


# ---------- COMMENTS CRUD (Task#1) ----------

@app.route("/api/tasks/<int:task_id>/comments", methods=["GET"])
def list_comments_for_task(task_id):
    if task_id not in tasks:
        return jsonify({"error": "task not found"}), 404

    task_comments = [c for c in comments.values() if c["task_id"] == task_id]
    return jsonify(task_comments), 200


@app.route("/api/tasks/<int:task_id>/comments", methods=["POST"])
def create_comment_for_task(task_id):
    if task_id not in tasks:
        return jsonify({"error": "task not found"}), 404

    data = request.get_json(silent=True) or {}
    text = data.get("text", "").strip()
    author = data.get("author", "").strip() or "Anonymous"

    if not text:
        return jsonify({"error": "text is required"}), 400

    comment_id = get_next_comment_id()
    comment = {
        "id": comment_id,
        "task_id": task_id,
        "text": text,
        "author": author,
    }
    comments[comment_id] = comment
    return jsonify(comment), 201


@app.route("/api/comments/<int:comment_id>", methods=["PUT"])
def update_comment(comment_id):
    comment = comments.get(comment_id)
    if not comment:
        return jsonify({"error": "comment not found"}), 404

    data = request.get_json(silent=True) or {}
    text = data.get("text", "").strip()
    author = data.get("author", "").strip()

    if text:
        comment["text"] = text
    if author:
        comment["author"] = author

    comments[comment_id] = comment
    return jsonify(comment), 200


@app.route("/api/comments/<int:comment_id>", methods=["DELETE"])
def delete_comment(comment_id):
    if comment_id not in comments:
        return jsonify({"error": "comment not found"}), 404

    del comments[comment_id]
    return jsonify({"message": "comment deleted"}), 200


if __name__ == "__main__":
    # For Docker / local dev
    app.run(host="0.0.0.0", port=5000)
