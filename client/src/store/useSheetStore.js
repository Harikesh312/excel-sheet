import { create } from 'zustand';

const generateGrid = (rows, cols) => {
    const grid = {};
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const cellId = `${String.fromCharCode(65 + c)}${r + 1}`;
            grid[cellId] = { value: '', formula: '', style: {} };
        }
    }
    return grid;
};

const useSheetStore = create((set, get) => ({
    sheetName: 'Untitled Spreadsheet',
    grid: generateGrid(20, 10), // 20 rows, 10 columns (A-J)
    colWidths: {}, // { "0": 100, "1": 200 } (index: width)
    selectedCell: null, // e.g., 'A1'

    setSheetName: (name) => set({ sheetName: name }),

    selectCell: (cellId) => set({ selectedCell: cellId }),

    resizeColumn: (colIndex, width) => set((state) => ({
        colWidths: { ...state.colWidths, [colIndex]: width }
    })),

    updateCell: (cellId, value) => set((state) => {
        const newGrid = { ...state.grid };
        newGrid[cellId] = { ...newGrid[cellId], value };
        return { grid: newGrid };
    }),

    updateFormula: (cellId, formula) => set((state) => {
        const newGrid = { ...state.grid };
        newGrid[cellId] = { ...newGrid[cellId], formula };
        return { grid: newGrid };
    }),

    // Basic styling (bold, italic, color)
    updateStyle: (cellId, style) => set((state) => {
        const newGrid = { ...state.grid };
        newGrid[cellId] = {
            ...newGrid[cellId],
            style: { ...newGrid[cellId].style, ...style }
        };
        return { grid: newGrid };
    }),

    // Load sheet data
    loadSheet: (data) => set({ grid: data.grid, sheetName: data.name }),
}));

export default useSheetStore;
