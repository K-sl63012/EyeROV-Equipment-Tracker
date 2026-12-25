
from flask import Flask
from flask_cors import CORS

from models import db
from routes import equipment_bp
from extensions import socketio

app = Flask(__name__)

CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///equipment.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# Initialize WebSocket support
socketio.init_app(app, cors_allowed_origins="*")

app.register_blueprint(equipment_bp)


@app.route("/")
def home():
    return "EyeROV Equipment Tracker API is running!"


with app.app_context():
    db.create_all()


if __name__ == "__main__":
    socketio.run(app, debug=True, use_reloader=False)
