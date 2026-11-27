
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import fs from 'fs';

const app = express();

// Middleware
app.use(cors());
app.use(morgan('dev'));

const logger = (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        const log = `${req.method} ${req.url} ${res.statusCode} ${duration}ms\n`;

        fs.appendFile('./server.log', log, (err) => {
            if (err) {
                console.error('Error writing to log file:', err);
            }
        });
    });

    next();
};

app.use(logger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req, res) => {
    res.status(200).send(
        'Patient Management API is running successfully!'
    );
});

// Validation middleware
const validate = (req, res, next) => {
    if (!req.body) {
        return res.status(400).send('Patient details missing');
    }

    const { name, ward, gender } = req.body;

    if (!name || !ward || !gender) {
        return res.status(400).send('Patient details missing');
    }

    next();
};

// Create patient
app.post('/api/v1/patients', validate, (req, res) => {
    res.status(200).json({
        message: 'Patient record created successfully'
    });
});

// Get all patients or filter by ward
app.get('/api/v1/patients', (req, res) => {
    const ward = req.query.ward;

    if (ward) {
        return res.status(200).json({
            message: `Patient records in ward ${ward} fetched successfully`
        });
    }

    res.status(200).json({
        message: 'All patient records fetched successfully'
    });
});

// Get patient by ID
app.get('/api/v1/patients/:id', (req, res) => {
    const id = req.params.id;

    res.status(200).json({
        message: `Patient with ${id} fetched successfully`
    });
});

// Update patient
app.put('/api/v1/patients/:id', (req, res) => {
    const id = req.params.id;

    res.status(200).json({
        message: `Patient with ${id} record updated successfully`
    });
});

// Delete patient
app.delete('/api/v1/patients/:id', (req, res) => {
    const id = req.params.id;

    res.status(200).json({
        message: `Patient with ${id} record deleted successfully`
    });
});

// 404 route
app.use((req, res) => {
    res.status(404).send('Route not found');
});

// Error handling middleware
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';

    res.status(status).send(message);
});

// Start server
const PORT = process.env.PORT || 9500;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api/v1/patients`);
});
