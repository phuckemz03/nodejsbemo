require('dotenv').config();
const express = require('express');
const app = express();
const spinRoutes = require('./src/routes/spinRoutes');

app.use(express.json());

app.use('/api', spinRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));