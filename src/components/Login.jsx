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
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0A0A0A]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text">TEDx</span>{' '}
            <span className="text-white">File Manager</span>
          </h1>
          <p className="text-gray-400">
            Connect to your S3 bucket to manage files
          </p>
        </div>

        <div className="bg-[#252525] border border-[#1C1C1C] rounded-xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {inputFields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  {field.label}
                </label>
                <div className="relative">
                  <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className={`w-full bg-[#0A0A0A] border ${
                      errors[field.name] ? 'border-red-500' : 'border-[#1C1C1C]'
                    } rounded-lg pl-11 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all`}
                  />
                </div>
                {errors[field.name] && (
                  <p className="text-red-400 text-xs mt-1">
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full gradient-bg text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Connect to Bucket
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          Your credentials are stored locally in your browser
        </p>
      </div>
    </div>
  );
};

export default Login;
