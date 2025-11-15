document.addEventListener("DOMContentLoaded", () => {
    const addForm = document.getElementById("addForm");
    const removeForm = document.getElementById("removeForm");
    const schemesTableBody = document.getElementById("schemesTableBody");
    const searchInput = document.getElementById("searchInput");
    let schemes = []; // Store schemes for filtering

    // Show the selected section
    window.showSection = function (sectionId) {
        document.querySelectorAll('.section').forEach(section => {
            section.style.display = section.id === sectionId ? 'block' : 'none';
        });
    };

    // Add Scheme
    addForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const schemeData = {
            name: document.getElementById("schemeName").value.trim(),
            description: document.getElementById("schemeDescription").value.trim(),
            caste: document.getElementById("caste").value.trim(),
            education: document.getElementById("education").value.trim(),
            gender: document.getElementById("gender").value,
            minIncome: parseFloat(document.getElementById("minIncome").value) || 0, // Changed minIncome to income
            link: document.getElementById("schemeLink").value.trim(), // Include link
        };

        try {
            const response = await fetch("http://localhost:3000/schemes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(schemeData),
            });
            if (response.ok) {
                alert("Scheme added successfully!");
                addForm.reset();
                loadSchemes(); // Reload schemes
            } else {
                alert(`Failed to add scheme: ${response.statusText}`);
            }
        } catch (error) {
            console.error("Error adding scheme:", error);
            alert("An error occurred while adding the scheme.");
        }
    });

    // Remove Scheme
    removeForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const schemeId = document.getElementById("removeItem").value;

        if (!schemeId) {
            alert("Please enter a valid scheme ID.");
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/schemes/${schemeId}`, {
                method: "DELETE",
            });
            if (response.ok) {
                alert("Scheme removed successfully!");
                removeForm.reset();
                loadSchemes(); // Reload schemes
            } else {
                alert(`Failed to remove scheme: ${response.statusText}`);
            }
        } catch (error) {
            console.error("Error removing scheme:", error);
            alert("An error occurred while removing the scheme.");
        }
    });

    // Load Schemes
    async function loadSchemes() {
        try {
            const response = await fetch("http://localhost:3000/schemes");
            const data = await response.json();
            schemes = data; // Update schemes array for search
            displaySchemes(data);
        } catch (error) {
            console.error("Error fetching schemes:", error);
            alert("An error occurred while loading schemes.");
        }
    }

    // Display Schemes
    function displaySchemes(schemesToDisplay) {
        schemesTableBody.innerHTML = "";
        schemesToDisplay.forEach((scheme) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${scheme.id}</td>
                <td>${scheme.name}</td>
                <td>${scheme.description}</td>
                <td>${scheme.caste}</td>
                <td>${scheme.education}</td>
                <td>${scheme.gender}</td>
                <td>${scheme.minIncome}</td> 
                <td><a href="${scheme.link}" target="_blank">Link</a></td>
            `;
            schemesTableBody.appendChild(row);
        });
    }

    // Filter Schemes
    searchInput.addEventListener("input", () => {
        const query = searchInput.value.toLowerCase();
        const filteredSchemes = schemes.filter((scheme) =>
            scheme.name.toLowerCase().includes(query) ||
            scheme.description.toLowerCase().includes(query) ||
            scheme.caste.toLowerCase().includes(query) ||
            scheme.education.toLowerCase().includes(query) ||
            scheme.gender.toLowerCase().includes(query) ||
            scheme.minIncome.toString().includes(query)
        );
        displaySchemes(filteredSchemes);
    });

    // Initial load
    loadSchemes();
});
