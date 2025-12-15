import React, { useState, useRef, useEffect } from 'react';
import useSheetStore from '../store/useSheetStore';
import useAuthStore from '../store/useAuthStore';
import { downloadSheet, parseExcelFile } from '../utils/exportUtils';
import { FileSpreadsheet, LogOut, Upload } from 'lucide-react';
import { useToastStore } from './Toast';

const MenuBar = ({ onOpen }) => {
  const { grid, sheetName, setSheetName, loadSheet } = useSheetStore();
  const { user, logout } = useAuthStore();
  const { addToast } = useToastStore();
  const [activeMenu, setActiveMenu] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleNotImplemented = (feature) => {
    addToast(`${feature} is not implemented yet.`, 'info');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
        const { name, grid: newGrid } = await parseExcelFile(file);
        // Merge with empty grid to ensure all cells exist
        // Note: Ideally use a merge function in store, but here we just load
        // We need to patch missing cells because Grid.jsx expects them? 
        // Actually we fixed Grid.jsx to handle missing keys, so this is safe.
        loadSheet({ name, grid: newGrid });
        addToast(`Uploaded "${name}" successfully!`, 'success');
    } catch (err) {
        console.error(err);
        addToast('Failed to parse file.', 'error');
    }
  };

  const menus = [
    { label: 'File', items: [
      { label: 'New', action: () => window.location.reload() }, 
      { label: 'Open Saved', action: onOpen }, 
      { label: 'Import File', action: () => fileInputRef.current.click() },
      { label: 'Download', subItems: [
        { label: 'Microsoft Excel (.xlsx)', action: () => downloadSheet(grid, sheetName) },
        { label: 'PDF (.pdf)', action: () => handleNotImplemented('PDF export') },
      ]},
    ]},
    { label: 'Edit', items: [{ label: 'Undo', action: () => handleNotImplemented('Undo') }, { label: 'Redo', action: () => handleNotImplemented('Redo') }] },
    { label: 'View', items: [{ label: 'Show/Hide', action: () => handleNotImplemented('Show/Hide') }] },
    { label: 'Insert', items: [{ label: 'Cells', action: () => handleNotImplemented('Insert Cells') }, { label: 'Rows', action: () => handleNotImplemented('Insert Rows') }] },
    { label: 'Format', items: [{ label: 'Text', action: () => handleNotImplemented('Format Text') }, { label: 'Number', action: () => handleNotImplemented('Format Number') }] },
    { label: 'Data', items: [{ label: 'Sort', action: () => handleNotImplemented('Sort') }] },
    { label: 'Tools', items: [{ label: 'Spelling', action: () => handleNotImplemented('Spelling') }] },
    { label: 'Extensions', items: [{ label: 'Add-ons', action: () => handleNotImplemented('Add-ons') }] },
    { label: 'Help', items: [{ label: 'Search', action: () => handleNotImplemented('Search') }] },
  ];

  // Click outside to close menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col bg-[#f9fbfd]" ref={menuRef}>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept=".xlsx, .xls, .csv" 
        className="hidden" 
      />

      {/* Top Header Row */}
      <div className="flex items-center px-4 py-2 gap-4">
        <div className="bg-green-700 p-1 rounded cursor-pointer">
           <FileSpreadsheet className="text-white" size={24} />
        </div>
        <div className="flex flex-col">
            <input 
                type="text" 
                value={sheetName} 
                onChange={(e) => setSheetName(e.target.value)}
                className="text-lg text-gray-700 bg-transparent border border-transparent hover:border-gray-400 rounded px-1 outline-none font-medium"
            />
            {/* Menu Items Row */}
            <div className="flex items-center gap-1 text-[13px] text-gray-600 select-none">
                {menus.map((menu) => (
                    <div key={menu.label} className="relative group">
                        <div 
                            className={`px-2 py-[2px] rounded hover:bg-gray-200 cursor-pointer ${activeMenu === menu.label ? 'bg-gray-200' : ''}`}
                            onClick={() => setActiveMenu(activeMenu === menu.label ? null : menu.label)}
                        >
                            {menu.label}
                        </div>
                        {/* Dropdown */}
                        {activeMenu === menu.label && (
                            <div className="absolute top-full left-0 bg-white shadow-lg border border-gray-200 py-2 min-w-[200px] z-50 rounded-md">
                                {menu.items.map((item, idx) => (
                                    <div key={idx} className="relative group/sub">
                                        <div 
                                            className="px-4 py-1.5 hover:bg-gray-100 cursor-pointer flex justify-between items-center"
                                            onClick={() => {
                                                if (item.subItems) return;
                                                if (item.action) item.action();
                                                setActiveMenu(null);
                                            }}
                                        >
                                            {item.label}
                                            {item.subItems && <span className="text-xs">▶</span>}
                                        </div>
                                        {/* Nested Dropdown */}
                                        {item.subItems && (
                                            <div className="absolute left-full top-0 bg-white shadow-lg border border-gray-200 py-2 min-w-[200px] hidden group-hover/sub:block rounded-md">
                                                 {item.subItems.map((sub, sIdx) => (
                                                    <div 
                                                        key={sIdx}
                                                        className="px-4 py-1.5 hover:bg-gray-100 cursor-pointer"
                                                        onClick={() => {
                                                            sub.action();
                                                            setActiveMenu(null);
                                                        }}
                                                    >
                                                        {sub.label}
                                                    </div>
                                                 ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
        
        {/* Right side (Share, User) */}
        <div className="ml-auto flex items-center gap-4 relative">
            <button className="bg-[#c2e7ff] hover:bg-[#b0dcf8] text-[#001d35] px-6 py-2 rounded-[20px] text-sm font-medium flex items-center gap-2">
                <span className="text-lg">🔒</span> Share
            </button>
             <div 
                className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-purple-500"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
             >
                {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            {/* User Dropdown */}
            {showProfileMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-4 py-2 border-b">
                        <p className="text-sm font-medium text-gray-900">{user?.username || 'User'}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <button 
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                    >
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MenuBar;
