// =================== GLOBAL VARIABLES ===================
let pieChart, barChart;
let currentEvents = []; // store events globally

// =================== SCREEN SWITCH ===================
function showScreen(id) {
    ["screen1", "screen2", "screen3", "screen4"].forEach(s =>
        document.getElementById(s).style.display = "none"
    );

    document.getElementById(id).style.display = "block";

    if (id === "screen3") {
        updateDashboard(currentEvents);
        updateCharts(currentEvents);
    }
    if (id === "screen4") showTimeline();
}

// =================== ADD EVENT ===================
function addEvent() {
    let name = document.getElementById("name").value;
    let date = document.getElementById("date").value;
    let time = document.getElementById("time").value;

    if (!name || !date || !time) {
        alert("Fill all fields");
        return;
    }

    fetch("/add-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, date, time })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to add event");
        return res.text();
    })
    .then(() => {
        alert("Event Added ✅");
        loadEvents();
        document.getElementById("name").value = "";
        document.getElementById("date").value = "";
        document.getElementById("time").value = "";
    })
    .catch(err => alert("Error: " + err.message));
}

// =================== LOAD EVENTS ===================
function loadEvents() {
    fetch("/events")
        .then(res => {
            if (!res.ok) throw new Error("Failed to load events");
            return res.json();
        })
        .then(data => {
            currentEvents = data; // store globally
            displayEvents(data);
            updateDashboard(data);
        })
        .catch(err => alert("Error: " + err.message));
}

// =================== DISPLAY EVENTS ===================
function displayEvents(events) {
    let container = document.getElementById("eventList");
    container.innerHTML = "";

    events.forEach(e => {
        container.innerHTML += `
            <div class="event-card ${e.status === "Completed" ? "completed" : ""}">
                <div>
                    <b>${e.name}</b><br>
                    ${e.date} | ${e.time}
                </div>

                <div>
                    <input type="checkbox"
                        ${e.status === "Completed" ? "checked" : ""}
                        onchange="toggleStatus(${e.id})">
                </div>

                <button onclick="deleteEvent(${e.id})">Delete</button>
            </div>
        `;
    });
}

// =================== TOGGLE STATUS ===================
function toggleStatus(id) {
    fetch(`/update-event/${id}`, { method: "PUT" })
        .then(res => {
            if (!res.ok) throw new Error("Failed to update status");
            return res.text();
        })
        .then(() => loadEvents())
        .catch(err => alert("Error: " + err.message));
}

// =================== DELETE EVENT ===================
function deleteEvent(id) {
    if (confirm("Delete event?")) {
        fetch(`/delete-event/${id}`, { method: "DELETE" })
            .then(res => {
                if (!res.ok) throw new Error("Failed to delete event");
                return res.text();
            })
            .then(() => loadEvents())
            .catch(err => alert("Error: " + err.message));
    }
}

// =================== DASHBOARD ===================
function updateDashboard(events = []) {
    document.getElementById("total").innerText = events.length;
    document.getElementById("pending").innerText =
        events.filter(e => e.status === "Pending").length;
    document.getElementById("completed").innerText =
        events.filter(e => e.status === "Completed").length;
}

// =================== TIMELINE ===================
function showTimeline() {
    fetch("/events")
        .then(res => {
            if (!res.ok) throw new Error("Failed to load timeline");
            return res.json();
        })
        .then(events => {
            let container = document.getElementById("timeline");
            container.innerHTML = "";

            let today = new Date();
            let upcoming = events
                .filter(e => new Date(e.date) >= today)
                .sort((a, b) => new Date(a.date) - new Date(b.date));

            upcoming.forEach(e => {
                container.innerHTML += `
                    <div class="timeline-item">
                        <div class="circle"></div>
                        <div class="content">
                            <h3>${e.name}</h3>
                            <p>${e.date} | ${e.time}</p>
                        </div>
                    </div>
                `;
            });
        })
        .catch(err => alert("Error: " + err.message));
}

// =================== UPDATE CHARTS ===================
function updateCharts(events) {
    const pieCanvas = document.getElementById("pieChart");
    const barCanvas = document.getElementById("barChart");

    if (!pieCanvas || !barCanvas) return;

    let total = events.length;
    let pending = events.filter(e => e.status === "Pending").length;
    let completed = events.filter(e => e.status === "Completed").length;

    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();

    pieChart = new Chart(pieCanvas, {
        type: "pie",
        data: {
            labels: ["Pending", "Completed"],
            datasets: [{
                data: [pending, completed],
                backgroundColor: ["orange", "green"]
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    barChart = new Chart(barCanvas, {
        type: "bar",
        data: {
            labels: ["Total", "Pending", "Completed"],
            datasets: [{
                label: "Events",
                data: [total, pending, completed],
                backgroundColor: ["blue", "orange", "green"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}

// =================== INITIAL LOAD ===================
window.onload = loadEvents;