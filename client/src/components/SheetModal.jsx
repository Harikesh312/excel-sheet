import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useToastStore } from './Toast';
import { FileSpreadsheet, X } from 'lucide-react';
import useSheetStore from '../store/useSheetStore';

const SheetModal = ({ onClose }) => {
  const [sheets, setSheets] = useState([]);
  const { loadSheet } = useSheetStore();
  const { addToast } = useToastStore();

  useEffect(() => {
    fetchSheets();
  }, []);

  const fetchSheets = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/sheets');
      setSheets(res.data);
    } catch (err) {
      addToast('Failed to load sheets', 'error');
    }
  };

  const handleOpen = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/sheets/${id}`);
      loadSheet(res.data);
      addToast(`Opened "${res.data.name}"`, 'success');
      onClose();
    } catch (err) {
      addToast('Failed to open sheet', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-96 max-h-[80vh] flex flex-col shadow-xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-bold text-lg">Open Spreadsheet</h3>
          <button onClick={onClose} className="hover:bg-gray-100 p-1 rounded-full"><X size={20}/></button>
        </div>
        <div className="overflow-y-auto p-2 flex-1">
          {sheets.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No saved sheets found.</p>
          ) : (
            sheets.map((sheet) => (
              <div 
                key={sheet._id} 
                onClick={() => handleOpen(sheet._id)}
                className="flex items-center gap-3 p-3 hover:bg-green-50 cursor-pointer rounded-lg transition"
              >
                <FileSpreadsheet className="text-green-600" />
                <div>
                  <div className="font-medium text-gray-800">{sheet.name}</div>
                  <div className="text-xs text-gray-500">Last modified: {new Date(sheet.lastModified).toLocaleDateString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SheetModal;
