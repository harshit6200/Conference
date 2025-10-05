import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';

const Home = () => {
  const navigate = useNavigate();
  const [quickCode, setQuickCode] = React.useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left side with logo and graphics */}
        <div className="flex-1 flex flex-col items-center md:items-start">
          <div className="w-32 h-32 rounded-2xl bg-gradient-to-r from-red-500 to-purple-600 shadow-2xl flex items-center justify-center mb-8 transform rotate-6">
            <img 
              src="/favicon.png" 
              alt="Conference Logo" 
              className="w-28 h-28 object-contain transform -rotate-6" 
            />
          </div>
          
          <div className="hidden md:block mt-8 p-6 bg-white/10 backdrop-blur-md rounded-2xl">
            <svg width="320" height="240" viewBox="0 0 500 400" className="w-full">
              {/* Main screen */}
              <rect x="50" y="30" width="400" height="240" rx="10" fill="#1E40AF" />
              
              {/* Person 1 */}
              <circle cx="120" cy="150" r="30" fill="#3B82F6" />
              <rect x="105" y="180" width="30" height="60" fill="#3B82F6" />
              
              {/* Person 2 */}
              <circle cx="250" cy="150" r="30" fill="#8B5CF6" />
              <rect x="235" y="180" width="30" height="60" fill="#8B5CF6" />
              
              {/* Person 3 */}
              <circle cx="380" cy="150" r="30" fill="#EC4899" />
              <rect x="365" y="180" width="30" height="60" fill="#EC4899" />
              
              {/* Audio waves */}
              <path d="M50 300 Q70 280 90 300 T130 280 T170 300 T210 280 T250 300 T290 280 T330 300 T370 280 T410 300" stroke="#60A5FA" strokeWidth="4" fill="none" />
              
              {/* Connection dots */}
              <circle cx="60" cy="340" r="6" fill="#60A5FA" />
              <circle cx="90" cy="340" r="6" fill="#60A5FA" />
              <circle cx="120" cy="340" r="6" fill="#60A5FA" />
              <circle cx="150" cy="340" r="6" fill="#60A5FA" opacity="0.6" />
              <circle cx="180" cy="340" r="6" fill="#60A5FA" opacity="0.3" />
            </svg>
          </div>
        </div>

        {/* Right side with content */}
        <div className="flex-1 text-center md:text-left max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Conference</span>
          </h1>
          
          <p className="text-lg text-blue-100 mb-10 leading-relaxed">
            Connect, collaborate, and communicate seamlessly with your team and clients through our powerful video conferencing platform. Experience crystal-clear audio, HD video, and intuitive collaboration tools.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Button 
              size="lg" 
              onClick={() => navigate('/signup')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 transition-all transform hover:-translate-y-1 shadow-lg hover:shadow-xl text-white"
            >
              Get Started Free
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => navigate('/signin')}
              className="border-white text-white hover:bg-white/10 transition-all"
            >
              Sign In
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <input
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              className="px-3 py-2 rounded-md bg-white/5 text-white placeholder:text-slate-200 flex-1"
              placeholder="Enter meeting code or link"
            />
            <Button
              variant="ghost"
              onClick={() => navigate('/join', { state: { code: quickCode } })}
              disabled={!quickCode}
            >
              Join
            </Button>
          </div>

          {/* Features list */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center md:text-left">
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-cyan-300 font-semibold mb-2">HD Video</div>
              <div className="text-sm text-blue-100">Crystal clear video quality</div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-cyan-300 font-semibold mb-2">Secure</div>
              <div className="text-sm text-blue-100">End-to-end encryption</div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-cyan-300 font-semibold mb-2">Collaborate</div>
              <div className="text-sm text-blue-100">Real-time screen sharing</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;