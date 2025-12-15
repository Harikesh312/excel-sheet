import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { useToastStore } from '../components/Toast';
import { GoogleLogin } from '@react-oauth/google';
import { Github } from 'lucide-react';

const LoginPage = ({ onSwitch }) => {
  const { login, googleLogin, githubLogin } = useAuthStore(); // Added githubLogin
  const { addToast } = useToastStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      addToast('Logged in successfully!', 'success');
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
    // Redirect to GitHub OAuth
    const GITHUB_CLIENT_ID = "YOUR_GITHUB_CLIENT_ID_HERE"; // Placeholder
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=user:email`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 font-sans">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Sign in to your account</h2>
      
      <div className="bg-white p-10 rounded-xl shadow-lg w-[480px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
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

          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500" />
                Remember me
            </label>
            <button type="button" className="text-green-600 font-medium hover:underline">
                Forgot password?
            </button>
          </div>

          <button type="submit" className="bg-green-600 text-white font-semibold py-3 rounded-md hover:bg-green-700 transition shadow-sm">
            Sign in
          </button>
        </form>

        <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-gray-500 font-medium">Or continue with</span>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
             {/* Google Button Wrapper */}
             <div className="flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => addToast('Google Login Failed', 'error')}
                    shape="rectangular"
                    width="200"
                />
             </div>
             {/* GitHub Button */}
             <button 
                onClick={handleGithubLogin}
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-md py-2 px-4 hover:bg-gray-50 transition font-medium text-gray-700"
             >
                <Github size={20} />
                GitHub
             </button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-600">
           Don't have an account? <button onClick={onSwitch} className="text-green-600 font-bold hover:underline">Sign up</button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
