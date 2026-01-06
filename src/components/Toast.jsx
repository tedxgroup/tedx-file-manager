import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle style={{ width: '20px', height: '20px' }} />,
    error: <XCircle style={{ width: '20px', height: '20px' }} />,
    warning: <AlertTriangle style={{ width: '20px', height: '20px' }} />,
  };

  const colors = {
    success: {
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: 'rgba(16, 185, 129, 0.5)',
      color: '#34D399',
    },
    error: {
      backgroundColor: 'rgba(239, 68, 68, 0.2)',
      borderColor: 'rgba(239, 68, 68, 0.5)',
      color: '#F87171',
    },
    warning: {
      backgroundColor: 'rgba(245, 158, 11, 0.2)',
      borderColor: 'rgba(245, 158, 11, 0.5)',
      color: '#FBBF24',
    },
  };

  const colorStyle = colors[type];

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '8px',
        border: `1px solid ${colorStyle.borderColor}`,
        backgroundColor: colorStyle.backgroundColor,
        color: colorStyle.color,
        backdropFilter: 'blur(8px)',
        zIndex: 50,
        animation: 'slide-up 0.3s ease-out forwards',
      }}
    >
      {icons[type]}
      <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{message}</span>
      <button
        onClick={onClose}
        style={{
          marginLeft: '8px',
          background: 'none',
          border: 'none',
          color: 'inherit',
          cursor: 'pointer',
          opacity: 0.7,
          transition: 'opacity 0.2s',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
        }}
        onMouseEnter={(e) => (e.target.style.opacity = '1')}
        onMouseLeave={(e) => (e.target.style.opacity = '0.7')}
      >
        <X style={{ width: '16px', height: '16px' }} />
      </button>
    </div>
  );
};

export default Toast;
