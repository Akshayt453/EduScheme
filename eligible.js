document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('schemes-container');

    try {
        const response = await fetch('http://localhost:3000/eligible-schemes');

        if (!response.ok) {
            // Backend responded with an error status (like 500)
            throw new Error(`Server responded with status ${response.status}`);
        }

        const schemes = await response.json();

        if (!Array.isArray(schemes) || schemes.length === 0) {
            container.innerHTML = '<p>No eligible schemes found.</p>';
            return;
        }

        // Clear the container and populate schemes
        container.innerHTML = '';
        schemes.forEach(scheme => {
            const div = document.createElement('div');
            div.className = 'scheme';
            div.innerHTML = `
                <h3>${scheme.name}</h3>
                <p>${scheme.description}</p>
                <p><strong>Link:</strong> <a href="${scheme.link}" target="_blank">Visit</a></p>
            `;
            container.appendChild(div);
        });

    } catch (error) {
        console.error('Error fetching schemes:', error);
        container.innerHTML = '<p>Error loading schemes. Please try again later.</p>';
    }
});
