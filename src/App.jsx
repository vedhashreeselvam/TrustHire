import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import InfoModal from './components/InfoModal.jsx';
import LandingPage from './pages/LandingPage.jsx';
import ScannerPage from './pages/ScannerPage.jsx';
import LearnScamsPage from './pages/LearnScamsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import {
  loadScanHistory,
  saveScanRecord,
  updateScanChecklist,
  deleteScanRecord,
  clearScanHistory,
} from './services/storageService.js';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [history, setHistory] = useState([]);
  const [activeRecord, setActiveRecord] = useState(null);
  const [infoModal, setInfoModal] = useState('');

  useEffect(() => {
    setHistory(loadScanHistory());
  }, []);

  const handleNavigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNewScan = (record) => {
    const nextHistory = saveScanRecord(record);
    setHistory(nextHistory);
    setActiveRecord(record);
  };

  const handleUpdateChecklist = (scanId, checklist) => {
    const nextHistory = updateScanChecklist(scanId, checklist);
    setHistory(nextHistory);
    setActiveRecord((prev) => (prev && prev.id === scanId ? { ...prev, checklist } : prev));
  };

  const handleSelectRecord = (record) => {
    setActiveRecord(record);
    handleNavigate('scanner');
  };

  const handleDeleteRecord = (scanId) => {
    const nextHistory = deleteScanRecord(scanId);
    setHistory(nextHistory);
    if (activeRecord?.id === scanId) {
      setActiveRecord(null);
    }
  };

  const handleClearHistory = () => {
    const nextHistory = clearScanHistory();
    setHistory(nextHistory);
    setActiveRecord(null);
  };

  return (
    <div className="app-shell">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        historyCount={history.length}
      />

      <main className="main-content">
        {activePage === 'home' && <LandingPage onNavigate={handleNavigate} />}
        {activePage === 'scanner' && (
          <ScannerPage
            activeRecord={activeRecord}
            onSaveNewScan={handleSaveNewScan}
            onUpdateChecklist={handleUpdateChecklist}
          />
        )}
        {activePage === 'learn' && <LearnScamsPage onNavigate={handleNavigate} />}
        {activePage === 'history' && (
          <HistoryPage
            history={history}
            onSelectRecord={handleSelectRecord}
            onDeleteRecord={handleDeleteRecord}
            onClearHistory={handleClearHistory}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer onOpenInfo={setInfoModal} onNavigate={handleNavigate} />
      <InfoModal type={infoModal} onClose={() => setInfoModal('')} />
    </div>
  );
}
