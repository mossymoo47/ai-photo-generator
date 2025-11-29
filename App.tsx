import React, { useState } from 'react';
import { Wand2, AlertCircle, Download, RefreshCw, Zap } from 'lucide-react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { editImageWithGemini } from './services/geminiService';
import { AppState, ProcessedImage } from './types';

const SUGGESTIONS = [
  "Add a retro filter",
  "Make it look like a pencil sketch",
  "Add a cyberpunk neon effect",
  "Remove the background",
  "Turn it into an oil painting",
  "Add fireworks in the sky"
];

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ProcessedImage | null>(null);
  const [resultImage, setResultImage] = useState<ProcessedImage | null>(null);
  const [prompt, setPrompt] = useState('');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!originalImage || !prompt.trim()) return;

    setAppState(AppState.PROCESSING);
    setError(null);
    setResultImage(null);

    try {
      const result = await editImageWithGemini(originalImage, prompt);
      setResultImage(result);
      setAppState(AppState.COMPLETE);
    } catch (err: any) {
      setError(err.message || "Something went wrong while generating the image.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setResultImage(null);
    setPrompt('');
    setAppState(AppState.IDLE);
    setError(null);
  };

  const downloadImage = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage.data;
      link.download = `edited-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 selection:bg-yellow-500/30">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-gray-900 fill-current" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
              Nano Banana
            </h1>
          </div>
          <div className="text-sm text-gray-400 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">1. Upload Source Image</h2>
              {originalImage && (
                <button onClick={handleReset} className="text-sm text-gray-400 hover:text-white flex items-center gap-1">
                  <RefreshCw size={14} /> Reset
                </button>
              )}
            </div>
            
            <ImageUploader 
              selectedImage={originalImage} 
              onImageSelect={(img) => {
                setOriginalImage(img);
                setResultImage(null);
                setAppState(AppState.IDLE);
              }} 
            />

            <div className="space-y-3">
               <h2 className="text-lg font-semibold text-white">2. Describe your edit</h2>
               <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., Make the background black and white, but keep the subject in color..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all resize-none h-32"
                  disabled={appState === AppState.PROCESSING}
                />
                <div className="absolute bottom-3 right-3 text-xs text-gray-500">
                    {prompt.length} chars
                </div>
               </div>
               
               {/* Quick Chips */}
               <div className="flex flex-wrap gap-2">
                 {SUGGESTIONS.map((suggestion) => (
                   <button
                     key={suggestion}
                     onClick={() => setPrompt(suggestion)}
                     className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-full transition-colors border border-gray-700"
                   >
                     {suggestion}
                   </button>
                 ))}
               </div>
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={!originalImage || !prompt || appState === AppState.PROCESSING}
              isLoading={appState === AppState.PROCESSING}
              className="w-full h-12 text-lg"
              icon={<Wand2 className="w-5 h-5" />}
            >
              {appState === AppState.PROCESSING ? 'Generating...' : 'Generate Edit'}
            </Button>
            
            {error && (
              <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl flex items-start gap-3 text-red-200">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-white">Result</h2>
            
            <div className={`w-full h-[600px] rounded-2xl border border-gray-800 bg-gray-900 flex flex-col items-center justify-center relative overflow-hidden ${!resultImage ? 'border-dashed' : ''}`}>
              
              {!resultImage && appState !== AppState.PROCESSING && (
                <div className="text-center text-gray-500 p-8">
                  <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Wand2 className="w-10 h-10 opacity-20" />
                  </div>
                  <p>Your edited masterpiece will appear here</p>
                </div>
              )}

              {appState === AppState.PROCESSING && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 z-20 space-y-4">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-yellow-500 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-yellow-500 font-medium animate-pulse">Gemini is thinking...</p>
                </div>
              )}

              {resultImage && (
                <>
                    <div className="w-full h-full p-4 flex items-center justify-center">
                        <img 
                            src={resultImage.data} 
                            alt="Edited Result" 
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" 
                        />
                    </div>
                    
                    {/* Floating Action Bar */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-gray-900/90 backdrop-blur border border-gray-700 p-2 rounded-xl shadow-xl">
                        <Button 
                            variant="secondary" 
                            onClick={downloadImage}
                            icon={<Download className="w-4 h-4" />}
                            className="text-sm h-9"
                        >
                            Download
                        </Button>
                        <div className="w-px h-6 bg-gray-700 mx-1"></div>
                        <span className="text-xs text-gray-400 px-2 font-medium">Generated by Gemini 2.5</span>
                    </div>
                </>
              )}
            </div>
            
            {resultImage && (
                 <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-300 mb-2">Prompt used:</h3>
                    <p className="text-gray-400 italic">"{prompt}"</p>
                 </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;