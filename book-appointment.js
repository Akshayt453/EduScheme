// Load experts and show them in card layout with forms
async function loadExperts() {
    try {
        const res = await fetch('http://localhost:3000/experts');
        const experts = await res.json();

        const container = document.getElementById('expertsContainer');
        container.innerHTML = '';

        experts.forEach(expert => {
            const card = document.createElement('div');
            card.className = 'expert-card';
            card.innerHTML = `
                <h3>${expert.name}</h3>
                <p><strong>Expertise:</strong> ${expert.expertise}</p>
                <form onsubmit="return bookAppointment(event, ${expert.id})">
                    <label>Date:</label>
                    <input type="date" required>
                    
                    <label>Time:</label>
                    <input type="time" required>
                    
                    <label>Week:</label>
                    <select required>
                        <option value="Week 1">Week 1</option>
                        <option value="Week 2">Week 2</option>
                        <option value="Week 3">Week 3</option>
                    </select>

                    <button type="submit">Book Appointment</button>
                </form>
            `;
            container.appendChild(card);
        });
    } catch (err) {
        console.error('Error loading experts:', err);
        alert('Failed to load experts');
    }
}

// Handle booking appointment
async function bookAppointment(event, expertId) {
    event.preventDefault();

    const form = event.target;
    const date = form.querySelector('input[type="date"]').value;
    const time = form.querySelector('input[type="time"]').value;
    const week = form.querySelector('select').value;

    // Get username from localStorage
    const username = localStorage.getItem('username');

    // Prepare appointment data
    const data = {
        expert_id: expertId,
        date,
        time,
        week,
        username
    };

    try {
        const res = await fetch('http://localhost:3000/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error('Booking failed');
        alert('Appointment booked successfully!');
        form.reset();
    } catch (err) {
        console.error('Error booking appointment:', err);
        alert('Failed to book appointment.');
    }
}

// Load experts when the page is ready
document.addEventListener('DOMContentLoaded', loadExperts);
