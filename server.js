const express = require('express');

const app = express();

app.use(express.json());
app.use(express.static('public'));

const jobsRoutes = require('./routes/jobs');

app.use('/jobs', jobsRoutes);

app.listen(3000, () => {
    console.log('Server running on port 3000');
});