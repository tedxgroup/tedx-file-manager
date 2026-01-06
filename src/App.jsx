import { useState, useEffect } from 'react';
import Login from './components/Login';
import FileExplorer from './components/FileExplorer';
import { initializeS3Client, listObjects } from './services/s3Service';

const STORAGE_KEY = 'tedx-file-manager-credentials';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const savedCredentials = localStorage.getItem(STORAGE_KEY);

    if (savedCredentials) {
      try {
        const credentials = JSON.parse(savedCredentials);
        initializeS3Client(credentials);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Failed to load saved credentials:', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsLoading(false);
  }, []);

  const handleLogin = async (credentials) => {
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      initializeS3Client(credentials);

      await listObjects('');

      localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login error:', error);

      if (error.name === 'NetworkError' || error.message?.includes('CORS') || error.message?.includes('fetch')) {
        setLoginError(
          'Connection failed. This may be a CORS issue. Please ensure your S3 bucket has proper CORS configuration that allows requests from this origin.'
        );
      } else if (error.name === 'InvalidAccessKeyId' || error.message?.includes('InvalidAccessKeyId')) {
        setLoginError(
          'Invalid Access Key ID. Please check your AWS credentials.'
        );
      } else if (error.name === 'SignatureDoesNotMatch' || error.message?.includes('SignatureDoesNotMatch')) {
        setLoginError(
          'Invalid Secret Access Key. Please check your AWS credentials.'
        );
      } else if (error.name === 'AccessDenied' || error.message?.includes('Access Denied')) {
        setLoginError(
          'Access denied. Please check your IAM permissions for the S3 bucket.'
        );
      } else if (error.message?.includes('bucket does not exist') || error.name === 'NoSuchBucket') {
        setLoginError(
          'Bucket not found. Please check the bucket name and region.'
        );
      } else {
        setLoginError(
          `Connection failed: ${error.message || 'Unknown error'}. Please check your credentials and try again.`
        );
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsAuthenticated(false);
    setLoginError(null);
  };

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#0A0A0A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            border: '2px solid rgba(16, 185, 129, 0.3)',
            borderTopColor: '#10B981',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
      </div>
    );
  }

  return isAuthenticated ? (
    <FileExplorer onLogout={handleLogout} />
  ) : (
    <Login
      onLogin={handleLogin}
      isLoading={isLoggingIn}
      error={loginError}
    />
  );
}

export default App;
