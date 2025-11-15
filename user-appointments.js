async function loadAppointments() {
    const username = localStorage.getItem('username');
    console.log("Username from localStorage:", username);
    if (!username) {
        alert("Username not found. Please login first.");
        return;
    }

    try {
        const res = await fetch(`http://localhost:3000/api/user-appointments/${username}`);
        if (!res.ok) {
            throw new Error('Failed to fetch appointments');
        }

        const data = await res.json();
        const container = document.getElementById('appointmentsContainer');
        container.innerHTML = "";

        if (data.length === 0) {
            container.innerHTML = "<p>No appointments found.</p>";
            return;
        }

        data.forEach(appt => {
            const card = document.createElement('div');
            card.className = "card";
            card.innerHTML = `
                <h4>Expert: ${appt.expert_name}</h4>
                <p>Date: ${appt.date}</p>
                <p>Time: ${appt.time}</p>
                <p>Week: ${appt.week}</p>
            `;
            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        alert("Failed to load appointments. Please try again later.");
    }
}

window.onload = loadAppointments;
