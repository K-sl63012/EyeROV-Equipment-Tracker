
# EyeROV Equipment Tracker

A full-stack web application for managing and monitoring equipment. It allows users to add, view, update, and delete equipment records, with real-time updates across multiple browser tabs using WebSockets.

## Features

- Add new equipment with name, type, and status.
- View all registered equipment.
- Update equipment details and status.
- Delete equipment records.
- Real-time synchronization across multiple browser tabs.
- Dashboard summary cards showing total equipment, available, in-use, and maintenance counts.
- Search equipment by name, type, or status.
- Colored status indicators.
- Responsive user interface.

## Technology Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- Flask
- Flask REST API
- Flask-SocketIO

**Database**
- SQLite
- Flask-SQLAlchemy

**Real-Time Communication**
- Socket.IO

## Project Structure

```text
EyeROV-Equipment-Tracker/
│
├── backend/
│   ├── app.py
│   ├── models.py
│   ├── routes.py
│   └── extensions.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/K-sl63012/EyeROV-Equipment-Tracker.git
cd EyeROV-Equipment-Tracker
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the virtual environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Start the backend server

```bash
python backend/app.py
```

The backend will run at:

http://127.0.0.1:5000

### 6. Open the frontend

Open `frontend/index.html` in your web browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/equipment` | Retrieve all equipment |
| POST | `/api/equipment` | Add new equipment |
| PUT | `/api/equipment/<id>` | Update equipment |
| DELETE | `/api/equipment/<id>` | Delete equipment |

## Equipment Status Options

- Available
- In Use
- Maintenance

## Real-Time Updates

The application uses Flask-SocketIO and Socket.IO to broadcast equipment creation, update, and deletion events.

When equipment details change in one browser tab, other connected tabs automatically refresh their equipment lists without requiring a manual page refresh.

## Database

SQLite is used to store equipment records. The database tables are automatically created when the Flask application starts.

## Author

Developed as a full-stack equipment management project for the EyeROV internship assignment.
