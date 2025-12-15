import mongoose from 'mongoose';

const SheetSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        default: 'Untitled Spreadsheet'
    },
    data: {
        type: Object, // Structured as { "A1": { value: "10", formula: "=5+5", style: {} } }
        default: {}
    },
    lastModified: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Sheet', SheetSchema);
