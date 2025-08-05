import BackgroundRemover from '../components/BackgroundRemover';

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-400 p-5">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-8 text-white">
          🎨 Background Remover Demo
        </h1>
        <p className="text-center text-white/80 mb-8 text-lg">
          This is a demo page showing how the BackgroundRemover component can be used in different pages.
        </p>
        
        <BackgroundRemover className="mb-8" />
        
        <div className="bg-white/10 rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-4">Features</h2>
          <ul className="space-y-2 text-lg">
            <li>✨ Drag & drop image upload</li>
            <li>🎛️ Adjustable tolerance and smoothing</li>
            <li>📊 Real-time progress tracking</li>
            <li>💾 Download processed images</li>
            <li>🔄 Reset functionality</li>
            <li>📱 Responsive design</li>
          </ul>
        </div>
      </div>
    </div>
  );
} 