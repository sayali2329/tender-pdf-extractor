import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import AuthForm from './components/Auth/AuthForm';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import PDFUploadPage from './components/PDFUpload/PDFUploadPage';

type View = 'dashboard' | 'upload';

function App() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthForm />
        <Toaster position="top-right" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      {currentView === 'dashboard' ? (
        <Dashboard 
          user={user} 
          onUploadNew={() => setCurrentView('upload')} 
        />
      ) : (
        <PDFUploadPage 
          user={user} 
          onUploadComplete={() => setCurrentView('dashboard')} 
        />
      )}
      
      <Toaster position="top-right" />
    </div>
  );
}

export default App;