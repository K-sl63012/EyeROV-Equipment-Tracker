
from flask import Blueprint, request, jsonify
from models import db, Equipment
from extensions import socketio

equipment_bp = Blueprint("equipment", __name__)

VALID_STATUSES = ["Available", "In Use", "Maintenance"]


# 1. GET - View all equipment
@equipment_bp.route("/api/equipment", methods=["GET"])
def get_equipment():
    equipment = Equipment.query.all()
    return jsonify([item.to_dict() for item in equipment]), 200


# 2. POST - Add new equipment
@equipment_bp.route("/api/equipment", methods=["POST"])
def add_equipment():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    name = data.get("name")
    equipment_type = data.get("type")
    status = data.get("status", "Available")

    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Valid name is required"}), 400

    if not isinstance(equipment_type, str) or not equipment_type.strip():
        return jsonify({"error": "Valid type is required"}), 400

    if status not in VALID_STATUSES:
        return jsonify({"error": "Invalid status"}), 400

    new_item = Equipment(
        name=name.strip(),
        type=equipment_type.strip(),
        status=status
    )

    db.session.add(new_item)
    db.session.commit()

    socketio.emit("equipment_created", {
        "equipment": new_item.to_dict()
    })

    print("EQUIPMENT CREATED EVENT SENT", flush=True)

    return jsonify({
        "message": "Equipment added successfully",
        "equipment": new_item.to_dict()
    }), 201


# 3. PUT - Update equipment
@equipment_bp.route("/api/equipment/<int:item_id>", methods=["PUT"])
def update_equipment(item_id):
    item = db.session.get(Equipment, item_id)

    if not item:
        return jsonify({"error": "Equipment not found"}), 404

    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    if "name" in data:
        if not isinstance(data["name"], str) or not data["name"].strip():
            return jsonify({"error": "Name cannot be empty"}), 400
        item.name = data["name"].strip()

    if "type" in data:
        if not isinstance(data["type"], str) or not data["type"].strip():
            return jsonify({"error": "Type cannot be empty"}), 400
        item.type = data["type"].strip()

    if "status" in data:
        if data["status"] not in VALID_STATUSES:
            return jsonify({"error": "Invalid status"}), 400
        item.status = data["status"]

    db.session.commit()

    print("STATUS UPDATE EVENT SENT:", item.to_dict(), flush=True)

    socketio.emit("equipment_updated", {
        "message": "Equipment updated",
        "equipment": item.to_dict()
    })

    return jsonify({
        "message": "Equipment updated successfully",
        "equipment": item.to_dict()
    }), 200


# 4. DELETE - Delete equipment
@equipment_bp.route("/api/equipment/<int:item_id>", methods=["DELETE"])
def delete_equipment(item_id):
    item = db.session.get(Equipment, item_id)

    if not item:
        return jsonify({"error": "Equipment not found"}), 404

    deleted_id = item.id

    db.session.delete(item)
    db.session.commit()

    socketio.emit("equipment_deleted", {
        "id": deleted_id
    })

    print("EQUIPMENT DELETED EVENT SENT:", deleted_id, flush=True)

    return jsonify({
        "message": "Equipment deleted successfully"
    }), 200
