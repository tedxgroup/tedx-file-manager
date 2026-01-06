import { useState } from 'react';
import { LogIn, Cloud, Key, MapPin, Lock } from 'lucide-react';

const Login = ({ onLogin, isLoading, error }) => {
  const [formData, setFormData] = useState({
    bucketName: '',
    region: '',
    accessKeyId: '',
    secretAccessKey: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.bucketName.trim()) {
      newErrors.bucketName = 'Bucket name is required';
    }
    if (!formData.region.trim()) {
      newErrors.region = 'Region is required';
    }
    if (!formData.accessKeyId.trim()) {
      newErrors.accessKeyId = 'Access Key ID is required';
    }
    if (!formData.secretAccessKey.trim()) {
      newErrors.secretAccessKey = 'Secret Access Key is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onLogin(formData);
    }
  };

  const inputFields = [
    {
      name: 'bucketName',
      label: 'Bucket Name',
      placeholder: 'my-s3-bucket',
      icon: Cloud,
      type: 'text',
    },
    {
      name: 'region',
      label: 'Region',
      placeholder: 'us-east-1',
      icon: MapPin,
      type: 'text',
    },
    {
      name: 'accessKeyId',
      label: 'Access Key ID',
      placeholder: 'AKIAIOSFODNN7EXAMPLE',
      icon: Key,
      type: 'text',
    },
    {
      name: 'secretAccessKey',
      label: 'Secret Access Key',
      placeholder: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      icon: Lock,
      type: 'password',
    },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: '#0A0A0A',
      }}
    >
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', marginBottom: '8px' }}>
            <span className="gradient-text">TEDx</span>{' '}
            <span style={{ color: '#ffffff' }}>File Manager</span>
          </h1>
          <p style={{ color: '#9CA3AF', fontSize: '0.95rem' }}>
            Connect to your S3 bucket to manage files
          </p>
        </div>

        {/* Form Card */}
        <div
          style={{
            backgroundColor: '#252525',
            border: '1px solid #1C1C1C',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <form onSubmit={handleSubmit}>
            {inputFields.map((field, index) => (
              <div key={field.name} style={{ marginBottom: index < inputFields.length - 1 ? '20px' : '24px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#D1D5DB',
                    marginBottom: '6px',
                  }}
                >
                  {field.label}
                </label>
                <div style={{ position: 'relative' }}>
                  <field.icon
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '20px',
                      height: '20px',
                      color: '#6B7280',
                    }}
                  />
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    style={{
                      width: '100%',
                      backgroundColor: '#0A0A0A',
                      border: `1px solid ${errors[field.name] ? '#EF4444' : '#1C1C1C'}`,
                      borderRadius: '8px',
                      paddingLeft: '44px',
                      paddingRight: '16px',
                      paddingTop: '12px',
                      paddingBottom: '12px',
                      color: '#ffffff',
                      fontSize: '0.95rem',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#10B981';
                      e.target.style.boxShadow = '0 0 0 2px rgba(16, 185, 129, 0.2)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = errors[field.name] ? '#EF4444' : '#1C1C1C';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                {errors[field.name] && (
                  <p style={{ color: '#F87171', fontSize: '0.75rem', marginTop: '4px' }}>
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}

            {error && (
              <div
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '20px',
                }}
              >
                <p style={{ color: '#F87171', fontSize: '0.875rem', margin: 0 }}>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="gradient-bg"
              style={{
                width: '100%',
                color: '#ffffff',
                fontWeight: '600',
                padding: '12px 16px',
                borderRadius: '8px',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.5 : 1,
                fontSize: '1rem',
                transition: 'opacity 0.2s',
              }}
            >
              {isLoading ? (
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#ffffff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                />
              ) : (
                <>
                  <LogIn style={{ width: '20px', height: '20px' }} />
                  Connect to Bucket
                </>
              )}
            </button>
          </form>
        </div>

        <p
          style={{
            textAlign: 'center',
            color: '#6B7280',
            fontSize: '0.75rem',
            marginTop: '24px',
          }}
        >
          Your credentials are stored locally in your browser
        </p>
      </div>
    </div>
  );
};

export default Login;
