import express from 'express';
import Sheet from '../models/Sheet.js';

const router = express.Router();

// Get all sheets (metadata only)
router.get('/', async (req, res) => {
    try {
        const sheets = await Sheet.find({}, 'name lastModified');
        res.json(sheets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get a specific sheet by ID
router.get('/:id', async (req, res) => {
    try {
        const sheet = await Sheet.findById(req.params.id);
        if (!sheet) return res.status(404).json({ message: 'Sheet not found' });
        res.json(sheet);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new sheet
router.post('/', async (req, res) => {
    const sheet = new Sheet({
        name: req.body.name,
        data: req.body.data
    });
    try {
        const newSheet = await sheet.save();
        res.status(201).json(newSheet);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update a sheet
router.put('/:id', async (req, res) => {
    try {
        const sheet = await Sheet.findById(req.params.id);
        if (!sheet) return res.status(404).json({ message: 'Sheet not found' });

        if (req.body.name) sheet.name = req.body.name;
        if (req.body.data) sheet.data = req.body.data;
        sheet.lastModified = Date.now();

        const updatedSheet = await sheet.save();
        res.json(updatedSheet);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a sheet
router.delete('/:id', async (req, res) => {
    try {
        const sheet = await Sheet.findById(req.params.id);
        if (!sheet) return res.status(404).json({ message: 'Sheet not found' });

        await sheet.deleteOne();
        res.json({ message: 'Sheet deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
