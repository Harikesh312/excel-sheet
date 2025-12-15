import React from 'react';
import useSheetStore from '../store/useSheetStore';
import { Bold, Italic, Save, Download } from 'lucide-react';
import axios from 'axios';

const Toolbar = () => {
  const { selectedCell, updateStyle, grid, sheetName } = useSheetStore();

  const handleStyle = (styleKey, value) => {
    if (!selectedCell) return;
    updateStyle(selectedCell, { [styleKey]: value });
  };

  const handleSave = async () => {
    try {
      await axios.post('http://localhost:5000/api/sheets', {
        name: sheetName,
        data: grid
      });
      alert('Sheet saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save sheet.');
    }
  };

  return (
    <div className="flex items-center gap-1 p-1 bg-[#f9fbfd] border-b border-gray-300 px-4">
      <button 
        onClick={() => handleSave()}
        className="p-1.5 hover:bg-gray-200 rounded text-gray-700"
        title="Save to Database"
      >
        <Save size={18} />
      </button>
      <div className="h-4 w-px bg-gray-300 mx-1"></div>
      <button 
        onClick={() => alert('Search (Not implemented)')}
        className="p-1.5 hover:bg-gray-200 rounded text-gray-700"
        title="Search"
      >
        <span className="text-sm font-bold">🔍</span>
      </button>
      <div className="h-4 w-px bg-gray-300 mx-1"></div>
      <select className="bg-transparent text-sm text-gray-700 border-none outline-none cursor-pointer hover:bg-gray-200 rounded px-1">
        <option>100%</option>
        <option>75%</option>
        <option>50%</option>
      </select>
      <div className="h-4 w-px bg-gray-300 mx-1"></div>
      <button 
        onClick={() => handleStyle('fontWeight', 'bold')}
        className="p-1.5 hover:bg-gray-200 rounded text-gray-700"
        title="Bold"
      >
        <Bold size={18} />
      </button>
      <button 
        onClick={() => handleStyle('fontStyle', 'italic')}
        className="p-1.5 hover:bg-gray-200 rounded text-gray-700"
        title="Italic"
      >
        <Italic size={18} />
      </button>
      <button 
        className="p-1.5 hover:bg-gray-200 rounded text-gray-700"
        title="Text Color"
      >
        <span className="text-lg leading-3 text-black font-bold border-b-4 border-black pb-0.5">A</span>
      </button>
      <div className="h-4 w-px bg-gray-300 mx-1"></div>
    </div>
  );
};

export default Toolbar;
