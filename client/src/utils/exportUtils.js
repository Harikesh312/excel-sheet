import * as XLSX from 'xlsx';

export const downloadSheet = (grid, sheetName) => {
    const rows = [];
    const maxRow = 20;
    const maxCol = 10;

    for (let r = 0; r < maxRow; r++) {
        const rowData = [];
        for (let c = 0; c < maxCol; c++) {
            const cellId = `${String.fromCharCode(65 + c)}${r + 1}`;
            const cell = grid[cellId];
            rowData.push(cell ? (cell.value || '') : '');
        }
        rows.push(rowData);
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);

    XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Sheet1');
    XLSX.writeFile(wb, `${sheetName || 'spreadsheet'}.xlsx`);
};

export const parseExcelFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convert to JSON (2D array)
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

                // Map back to our grid structure (A1, B1...)
                const newGrid = {};
                jsonData.forEach((row, rowIndex) => {
                    row.forEach((cellValue, colIndex) => {
                        if (rowIndex < 20 && colIndex < 10) { // Limit to our grid size for now
                            const cellId = `${String.fromCharCode(65 + colIndex)}${rowIndex + 1}`;
                            newGrid[cellId] = { value: String(cellValue), formula: '', style: {} };
                        }
                    });
                });

                resolve({ name: firstSheetName, grid: newGrid });
            } catch (err) {
                reject(err);
            }
        };
        reader.readAsArrayBuffer(file);
    });
};
