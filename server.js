const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

app.use(express.static(__dirname)); // Serve all files from web2 folder

// PostgreSQL connection
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'kit@123',
    port: 5432,
});

// --- Serve HTML pages directly ---
app.get('/eligible', (req, res) => {
    res.sendFile(path.join(__dirname, 'eligible.html'));
});

app.get('/book', (req, res) => {
    res.sendFile(path.join(__dirname, 'book.html'));
});

app.get('/user-appointments', (req, res) => {
    res.sendFile(path.join(__dirname, 'user-appointments.html'));
});

// --- SCHEMES SECTION ---
app.post('/schemes', async (req, res) => {
    const { name, description, caste, education, gender, minIncome, link } = req.body;
    console.log('Incoming Scheme Data:', req.body);  // <-- Add this
    try {
        const result = await pool.query(
            'INSERT INTO schemes (name, description, caste, education, gender, "minIncome", link) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [name, description, caste, education, gender, minIncome, link]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error adding scheme:', error);
        res.status(500).send('Error adding scheme');
    }
});

app.get('/schemes', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM schemes');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching schemes:', error);
        res.status(500).send('Error fetching schemes');
    }
});

app.get('/schemes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM schemes WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            res.status(404).send('Scheme not found');
        } else {
            res.json(result.rows[0]);
        }
    } catch (error) {
        console.error('Error fetching scheme by ID:', error);
        res.status(500).send('Error fetching scheme');
    }
});

app.put('/schemes/:id', async (req, res) => {
    const { id } = req.params;
    const { name, description, caste, education, minIncome } = req.body;
    try {
        const result = await pool.query(
            'UPDATE schemes SET name = $1, description = $2, caste = $3, education = $4, "minIncome" = $5 WHERE id = $6 RETURNING *',
            [name, description, caste, education, minIncome, id]
        );
        if (result.rows.length === 0) {
            res.status(404).send('Scheme not found');
        } else {
            res.json(result.rows[0]);
        }
    } catch (error) {
        console.error('Error updating scheme:', error);
        res.status(500).send('Error updating scheme');
    }
});

app.delete('/schemes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM schemes WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            res.status(404).send('Scheme not found');
        } else {
            res.status(200).json({ message: 'Scheme deleted successfully' });
        }
    } catch (error) {
        console.error('Error deleting scheme:', error);
        res.status(500).send('Error deleting scheme');
    }
});

// --- USER REGISTRATION/LOGIN ---
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required!" });
    }
    try {
        const result = await pool.query(
            'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *',
            [username, password]
        );
        res.status(201).json({ message: 'Registration successful', user: result.rows[0] });
    } catch (error) {
        console.error('Error during registration:', error);
        if (error.code === '23505') {
            // Unique constraint violation
            return res.status(400).send('Username already exists');
        }
        res.status(500).send('Registration failed');
    }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 AND password = $2',
            [username, password]
        );
        if (result.rows.length > 0) {
            res.status(200).json({ message: 'Login successful' });
        } else {
            res.status(401).send('Invalid credentials');
        }
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).send('Login failed');
    }
});

// --- PROFILE CREATION ---
app.post('/create-profile', async (req, res) => {
    const { username, name, age, gender, caste, income, education } = req.body;
    
    try {
        // Check if a profile already exists for this username
        const existing = await pool.query('SELECT * FROM info WHERE username = $1', [username]);
        if (existing.rows.length > 0) {
            // 409 Conflict: Profile already exists for this user
            return res.status(409).json({ message: 'Profile already exists for this username.' });
        }

        // Insert new profile
        const result = await pool.query(
            'INSERT INTO info (username, name, age, gender, caste, income, education) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [username, name, age, gender, caste, income, education]
        );
        res.status(201).json({ message: 'Profile created successfully', profile: result.rows[0] });
    } catch (error) {
        console.error('Error creating profile:', error);
        res.status(500).send('Error creating profile');
    }
});


//update-profile

app.put('/update-profile', async (req, res) => {
    const { username, name, age, gender, caste, income, education } = req.body;
    console.log("Received update-profile request:", req.body); // 🔍 Add this

    try {
        const existing = await pool.query('SELECT * FROM info WHERE username = $1', [username]);

        if (existing.rows.length === 0) {
            return res.status(404).json({ message: 'Profile not found for this username.' });
        }

        const result = await pool.query(
            `UPDATE info 
             SET name = $1, age = $2, gender = $3, caste = $4, income = $5, education = $6 
             WHERE username = $7 
             RETURNING *`,
            [name, age, gender, caste, income, education, username]
        );
        console.log("Profile updated successfully:", result.rows[0]); // 🔍 Add this
        res.status(200).json({ message: 'Profile updated successfully', profile: result.rows[0] });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: 'Error updating profile' });
    }
});




// --- ELIGIBLE SCHEMES BASED ON PROFILE ---
app.get('/eligible-schemes', async (req, res) => {
    try {
        const profileResult = await pool.query('SELECT * FROM info ORDER BY id DESC LIMIT 1');
        const profile = profileResult.rows[0];
        if (!profile) return res.status(404).json({ message: 'No user profile found' });

        const userCaste = profile.caste.toLowerCase().trim();
        const userGender = profile.gender.toLowerCase().trim();
        const userIncome = parseFloat(profile.income);

        const schemesResult = await pool.query('SELECT * FROM schemes');
        const eligibleSchemes = schemesResult.rows.filter(scheme => {
            const schemeCaste = (scheme.caste || '').toLowerCase().replace(/[.,]/g, '').trim();
            const schemeGender = (scheme.gender || '').toLowerCase().trim();
            const schemeMinIncome = parseFloat(scheme.minIncome);

            // Check income
            const incomeEligible = isNaN(schemeMinIncome) || userIncome <= schemeMinIncome;

            // Check gender
            const genderEligible = !schemeGender || schemeGender === 'both' || schemeGender === userGender;

            // Check caste match
            const casteEligible = (
                schemeCaste.includes('for all categories') ||
                schemeCaste.includes(userCaste) ||
                (userCaste === 'obc' && schemeCaste.includes('obc')) ||
                (userCaste === 'sc' && schemeCaste.includes('sc')) ||
                (userCaste === 'st' && schemeCaste.includes('st')) ||
                (userCaste === 'minority' && schemeCaste.includes('minority'))
            );

            return incomeEligible && genderEligible && casteEligible;
        });

        console.log("Eligible schemes:", eligibleSchemes.map(s => s.name)); // Debugging log
        res.json(eligibleSchemes);

    } catch (error) {
        console.error('Error fetching eligible schemes:', error);
        res.status(500).json({ message: 'Server error', details: error.message });
    }
});










// --- EXPERTS LIST ---
app.get('/experts', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM experts');
        res.json(result.rows);
    } catch (err) {
        res.status(500).send('Failed to fetch experts');
    }
});

// --- APPOINTMENTS SECTION ---
app.post('/appointments', async (req, res) => {
    const { expert_id, date, time, week, username } = req.body;
    try {
        await pool.query(
            'INSERT INTO appointments (expert_id, date, time, week, username) VALUES ($1, $2, $3, $4, $5)',
            [expert_id, date, time, week, username]
        );
        res.send({ message: 'Appointment booked successfully' });
    } catch (err) {
        console.error('Appointment booking error:', err.message, err.stack);
        res.status(500).send('Failed to book appointment');
    }
});

app.get('/api/user-appointments/:username', async (req, res) => {
    const { username } = req.params;
    console.log('Fetching appointments for:', username); // <--- ADD THIS
    try {
        const result = await pool.query(
            `SELECT a.*, e.name AS expert_name 
             FROM appointments a 
             JOIN experts e ON a.expert_id = e.id 
             WHERE a.username = $1 ORDER BY a.date, a.time`,
            [username]
        );
        console.log('Fetched appointments:', result.rows);  // <-- Add this
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching user appointments:', err);
        res.status(500).send('Failed to fetch user appointments');
    }
});




// --- START SERVER ---
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
