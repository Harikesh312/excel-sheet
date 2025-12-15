import React from 'react';
import useSheetStore from '../store/useSheetStore';

const FormulaBar = () => {
  const { selectedCell, grid, updateCell, updateFormula } = useSheetStore();
  
  const cellData = selectedCell ? grid[selectedCell] : null;
  
  const handleChange = (e) => {
    if (!selectedCell) return;
    const value = e.target.value;
    // Basic logic: if starts with =, it's a formula
    if (value.startsWith('=')) {
        updateFormula(selectedCell, value);
    } else {
        updateCell(selectedCell, value);
    }
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-white border-b border-gray-300">
      <div className="text-sm font-bold w-10 text-center text-gray-500">
        {selectedCell || ''}
      </div>
      <div className="h-6 w-px bg-gray-300"></div>
      <input
        type="text"
        className="w-full px-2 py-1 outline-none text-sm"
        placeholder="Enter value or formula"
        value={cellData ? (cellData.formula || cellData.value) : ''}
        onChange={handleChange}
        disabled={!selectedCell}
      />
    </div>
  );
};

export default FormulaBar;
