import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { useToastStore } from '../components/Toast';
import { GoogleLogin } from '@react-oauth/google';
import { Github } from 'lucide-react';

const RegisterPage = ({ onSwitch }) => {
  const { register, googleLogin, githubLogin } = useAuthStore();
  const { addToast } = useToastStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(username, email, password);
    if (result.success) {
      addToast('Registration successful! Please login.', 'success');
      onSwitch();
    } else {
      addToast(result.message, 'error');
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const result = await googleLogin(credentialResponse.credential);
    if (result.success) {
      addToast('Logged in with Google!', 'success');
    } else {
      addToast(result.message, 'error');
    }
  };

  const handleGithubLogin = () => {
    const GITHUB_CLIENT_ID = "YOUR_GITHUB_CLIENT_ID_HERE";
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=user:email`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 font-sans">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Create your account</h2>
      
      <div className="bg-white p-10 rounded-xl shadow-lg w-[480px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
           <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder='Enter your username'
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Email address</label>
            <input
              type="email"
              className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Enter your email'
              required
            />
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter your password'
              required
            />
          </div>

          <button type="submit" className="bg-green-600 text-white font-semibold py-3 rounded-md hover:bg-green-700 transition shadow-sm">
            Sign up
          </button>
        </form>

        <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-gray-500 font-medium">Or register with</span>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
             <div className="flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => addToast('Google Login Failed', 'error')}
                    shape="rectangular"
                    width="200"
                    text="signup_with"
                />
             </div>
             <button 
                onClick={handleGithubLogin}
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 px-4 hover:bg-gray-50 transition font-medium text-gray-700"
             >
                <Github size={20} />
                GitHub
             </button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-600">
           Already have an account? <button onClick={onSwitch} className="text-green-600 font-bold hover:underline">Log in</button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
