const express = require('express');
const cors = require('cors');
const path = require('path');
const { processHierarchies } = require('./graphProcessor');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all origins (required for cross-origin evaluator calls)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Identity Credentials (configurable via environment variables)
const USER_ID = process.env.USER_ID || "swayamkataria_21112005";
const EMAIL_ID = process.env.EMAIL_ID || "swayam0980.be23@chitkara.edu.in";
const ROLL_NUMBER = process.env.ROLL_NUMBER || "2310990980";

/**
 * @route GET /bfhl
 * @desc Fallback route for standard Bajaj verification
 */
app.get('/bfhl', (req, res) => {
  res.status(200).json({
    operation_code: 1
  });
});

/**
 * @route POST /bfhl
 * @desc Process nodes list and return hierarchical analysis
 */
app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        error: "Invalid input format. Expected an array of node strings in 'data'."
      });
    }

    const processed = processHierarchies(data);

    const response = {
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: ROLL_NUMBER,
      ...processed
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("API error:", error);
    res.status(500).json({
      is_success: false,
      error: "Internal server error occurred while processing hierarchy."
    });
  }
});

// Serve React build files statically
app.use(express.static(path.join(__dirname, 'client/dist')));

// Fallback all other routes to React App (Single Page Application routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
