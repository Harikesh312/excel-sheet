import React, { useState, useRef } from 'react';
import useSheetStore from '../store/useSheetStore';

const Grid = () => {
  const { grid, selectedCell, selectCell, updateCell, colWidths, resizeColumn } = useSheetStore();
  
  const rows = 20;
  const cols = 10; // A-J
  const DEFAULT_WIDTH = 100;

  // Resizing state
  const resizingCol = useRef(null);
  const resizeStartPos = useRef(null);
  const resizeStartWidth = useRef(null);

  const getCellId = (r, c) => `${String.fromCharCode(65 + c)}${r + 1}`;

  const handleCellClick = (cellId) => {
    selectCell(cellId);
  };

  const handleChange = (e, cellId) => {
    updateCell(cellId, e.target.value);
  };

  // Resize Handlers
  const handleMouseDown = (e, colIndex) => {
    e.preventDefault();
    resizingCol.current = colIndex;
    resizeStartPos.current = e.clientX;
    resizeStartWidth.current = colWidths[colIndex] || DEFAULT_WIDTH;
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (resizingCol.current === null) return;
    const diff = e.clientX - resizeStartPos.current;
    const newWidth = Math.max(50, resizeStartWidth.current + diff);
    resizeColumn(resizingCol.current, newWidth);
  };

  const handleMouseUp = () => {
    resizingCol.current = null;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  // Evaluate formula (Basic implementation)
  const evaluateCell = (cell) => {
    if (!cell) return '';
    if (cell.formula) {
        try {
            const formula = cell.formula.substring(1); 
            const parsed = formula.replace(/[A-J][1-9][0-9]?/g, (match) => {
                const refCell = grid[match] || { value: 0 };
                const val = parseFloat(refCell.value);
                return isNaN(val) ? 0 : val;
            });
            // eslint-disable-next-line no-eval
            return eval(parsed); 
        } catch (e) {
            return 'ERROR';
        }
    }
    return cell.value;
  };

  const renderColumnHeaders = () => {
    return (
      <div className="flex sticky top-0 z-20 bg-gray-100">
        <div className="w-10 flex-shrink-0 bg-gray-100 border-r border-b border-gray-300"></div>
        {Array.from({ length: cols }).map((_, c) => {
           const width = colWidths[c] || DEFAULT_WIDTH;
           return (
            <div 
                key={c} 
                className="relative bg-gray-100 border-r border-b border-gray-300 flex items-center justify-center font-bold text-xs text-gray-600 h-8 select-none"
                style={{ width: `${width}px`, flexShrink: 0 }}
            >
                {String.fromCharCode(65 + c)}
                {/* Resize Handle */}
                <div 
                    className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-green-500 z-30"
                    onMouseDown={(e) => handleMouseDown(e, c)}
                ></div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="overflow-auto flex-1 relative">
      {renderColumnHeaders()}
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex">
          {/* Row Number */}
          <div className="w-10 flex-shrink-0 bg-gray-100 border-r border-b border-gray-300 flex items-center justify-center font-bold text-xs text-gray-600 h-8 sticky left-0 z-10">
            {r + 1}
          </div>
          {/* Cells */}
          {Array.from({ length: cols }).map((_, c) => {
            const cellId = getCellId(r, c);
            const cell = grid[cellId] || { value: '', formula: '', style: {} }; // Fallback to avoid crash
            const isSelected = selectedCell === cellId;
            const displayValue = isSelected ? (cell.formula || cell.value) : evaluateCell(cell);
            const width = colWidths[c] || DEFAULT_WIDTH;
            
            return (
              <input
                key={cellId}
                className={`h-8 border-r border-b border-gray-200 px-1 text-sm outline-none 
                  ${isSelected ? 'border-2 border-green-500 z-10' : ''}`}
                style={{
                  width: `${width}px`,
                  flexShrink: 0,
                  fontWeight: cell.style?.fontWeight || 'normal',
                  fontStyle: cell.style?.fontStyle || 'normal',
                }}
                value={displayValue || ''}
                onClick={() => handleCellClick(cellId)}
                onChange={(e) => handleChange(e, cellId)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Grid;
