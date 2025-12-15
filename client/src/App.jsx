import React, { useState } from 'react';
import Toolbar from './components/Toolbar';
import FormulaBar from './components/FormulaBar';
import Grid from './components/Grid';
import MenuBar from './components/MenuBar';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import useAuthStore from './store/useAuthStore';
import { ToastContainer } from './components/Toast';
import SheetModal from './components/SheetModal';

function App() {
  const { user } = useAuthStore();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user) {
    return (
      <>
        {isRegistering ? (
          <RegisterPage onSwitch={() => setIsRegistering(false)} />
        ) : (
          <LoginPage onSwitch={() => setIsRegistering(true)} />
        )}
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="h-screen flex flex-col font-sans text-gray-800 bg-white overflow-hidden">
      <MenuBar onOpen={() => setIsModalOpen(true)} />
      <Toolbar />
      <FormulaBar />
      <Grid />
      <ToastContainer />
      {isModalOpen && <SheetModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}

export default App;
