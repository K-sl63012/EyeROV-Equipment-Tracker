
const API_URL = "http://127.0.0.1:5000/api/equipment";

const socket = io("http://127.0.0.1:5000");

const equipmentForm = document.getElementById("equipmentForm");
const equipmentList = document.getElementById("equipmentList");
const equipmentCount = document.getElementById("equipmentCount");
const searchInput = document.getElementById("searchInput");

let allEquipment = [];


// 1. Load equipment from backend
async function loadEquipment() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch equipment");
        }

        allEquipment = await response.json();

        updateDashboard();
        displayEquipment(allEquipment);

    } catch (error) {
        console.error("Error loading equipment:", error);
        equipmentCount.textContent = "Unable to load equipment.";
    }
}


// 2. Update dashboard summary cards
function updateDashboard() {
    const total = allEquipment.length;

    const available = allEquipment.filter(
        item => item.status === "Available"
    ).length;

    const inUse = allEquipment.filter(
        item => item.status === "In Use"
    ).length;

    const maintenance = allEquipment.filter(
        item => item.status === "Maintenance"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("availableCount").textContent = available;
    document.getElementById("inUseCount").textContent = inUse;
    document.getElementById("maintenanceCount").textContent = maintenance;
}


// 3. Display equipment in table
function displayEquipment(equipment) {

    equipmentList.innerHTML = "";

    equipmentCount.textContent =
        `Showing ${equipment.length} of ${allEquipment.length} equipment items`;

    if (equipment.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No equipment found.";
        cell.style.textAlign = "center";
        cell.style.padding = "25px";

        row.appendChild(cell);
        equipmentList.appendChild(row);
        return;
    }

    equipment.forEach(item => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = item.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const typeCell = document.createElement("td");
        typeCell.textContent = item.type;

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");
        statusBadge.textContent = item.status;
        statusBadge.classList.add("status");

        if (item.status === "Available") {
            statusBadge.classList.add("status-available");
        } else if (item.status === "In Use") {
            statusBadge.classList.add("status-in-use");
        } else if (item.status === "Maintenance") {
            statusBadge.classList.add("status-maintenance");
        }

        statusCell.appendChild(statusBadge);

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {
            editEquipment(item);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteEquipment(item.id);
        });

        actionsCell.append(editButton, deleteButton);

        row.append(
            idCell,
            nameCell,
            typeCell,
            statusCell,
            actionsCell
        );

        equipmentList.appendChild(row);
    });
}


// 4. Add or update equipment
equipmentForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const id = document.getElementById("equipmentId").value;

    const equipmentData = {
        name: document.getElementById("name").value.trim(),
        type: document.getElementById("type").value.trim(),
        status: document.getElementById("status").value
    };

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(equipmentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Something went wrong");
            return;
        }

        equipmentForm.reset();
        resetForm();

        // Refresh current tab
        loadEquipment();

    } catch (error) {
        console.error("Error saving equipment:", error);
        alert("Could not connect to the server.");
    }
});


// 5. Edit equipment
function editEquipment(item) {

    document.getElementById("equipmentId").value = item.id;
    document.getElementById("name").value = item.name;
    document.getElementById("type").value = item.type;
    document.getElementById("status").value = item.status;

    document.getElementById("formTitle").textContent =
        "Edit Equipment";

    document.getElementById("submitButton").textContent =
        "Update Equipment";

    document.getElementById("cancelButton").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// 6. Delete equipment
async function deleteEquipment(id) {

    if (!confirm("Are you sure you want to delete this equipment?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Could not delete equipment");
            return;
        }

        loadEquipment();

    } catch (error) {
        console.error("Error deleting equipment:", error);
        alert("Could not connect to the server.");
    }
}


// 7. Reset form
function resetForm() {

    document.getElementById("equipmentId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Equipment";

    document.getElementById("submitButton").textContent =
        "Add Equipment";

    document.getElementById("cancelButton").hidden = true;
}


document.getElementById("cancelButton").addEventListener("click", () => {

    equipmentForm.reset();
    resetForm();

});


// 8. Search equipment
searchInput.addEventListener("input", () => {

    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredEquipment = allEquipment.filter(item =>

        item.name.toLowerCase().includes(searchTerm) ||
        item.type.toLowerCase().includes(searchTerm) ||
        item.status.toLowerCase().includes(searchTerm)

    );

    displayEquipment(filteredEquipment);

});


// 9. WebSocket connection
socket.on("connect", () => {

    console.log("Connected to EyeROV WebSocket server!");

});


// 10. Live updates
socket.on("equipment_created", (data) => {

    console.log("New equipment added:", data);
    loadEquipment();

});


socket.on("equipment_updated", (data) => {

    console.log("Live equipment update received:", data);
    loadEquipment();

});


socket.on("equipment_deleted", (data) => {

    console.log("Equipment deleted:", data);
    loadEquipment();

});


// 11. Initial dashboard load
loadEquipment();
