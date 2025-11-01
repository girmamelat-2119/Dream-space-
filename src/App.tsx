import React, { useState, FormEvent, ChangeEvent } from 'react';

type TabType = 'redesign' | 'suggest' | 'customization' | 'custom-prompt';

function App() {
  // State Management
  const [activeTab, setActiveTab] = useState<TabType>('redesign');
  const [prompt, setPrompt] = useState<string>('');
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [redesignedImage, setRedesignedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  // Customization options
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedFurniture, setSelectedFurniture] = useState<string>('');
  
  // Custom prompt
  const [customPromptText, setCustomPromptText] = useState<string>('');

  const tabs = [
    { id: 'redesign' as TabType, label: 'Redesign', icon: '🎨', desc: 'Transform your space' },
    { id: 'suggest' as TabType, label: 'Suggest', icon: '💡', desc: 'Get AI suggestions' },
    { id: 'customization' as TabType, label: 'Customization', icon: '⚙️', desc: 'Fine-tune details' },
    { id: 'custom-prompt' as TabType, label: 'Custom Prompt', icon: '✨', desc: 'Advanced control' },
  ];

  const styleOptions = ['Modern', 'Minimalist', 'Industrial', 'Scandinavian', 'Bohemian', 'Traditional', 'Contemporary'];
  const colorOptions = ['Neutral', 'Warm', 'Cool', 'Vibrant', 'Monochrome', 'Earth Tones'];
  const furnitureOptions = ['Wooden', 'Metal', 'Glass', 'Mixed Materials', 'Upholstered'];

  // Handle file selection and convert to base64
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setOriginalImage(result);
      setError(null);
    };
    reader.onerror = () => {
      setError('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  // Handle form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!originalImage) {
      setError('Please upload an image');
      return;
    }

    let finalPrompt = '';
    let endpoint = '';

    switch (activeTab) {
      case 'redesign':
        if (!prompt.trim()) {
          setError('Please enter a design prompt');
          return;
        }
        finalPrompt = prompt.trim();
        endpoint = '/api/redesign';
        break;
      
      case 'suggest':
        endpoint = '/api/suggest';
        break;
      
      case 'customization':
        if (!selectedStyle && !selectedColor && !selectedFurniture) {
          setError('Please select at least one customization option');
          return;
        }
        finalPrompt = `Style: ${selectedStyle}, Colors: ${selectedColor}, Furniture: ${selectedFurniture}`;
        endpoint = '/api/customize';
        break;
      
      case 'custom-prompt':
        if (!customPromptText.trim()) {
          setError('Please enter a custom prompt');
          return;
        }
        finalPrompt = customPromptText.trim();
        endpoint = '/api/custom-prompt';
        break;
    }

    setIsLoading(true);
    setError(null);
    setRedesignedImage(null);
    setSuggestions([]);

    try {
      const response = await fetch(`http://localhost:3001${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: originalImage,
          prompt: finalPrompt,
          ...(activeTab === 'customization' && {
            style: selectedStyle,
            color: selectedColor,
            furniture: selectedFurniture,
          }),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server error: ${response.status}`);
      }

      const data = await response.json();
      
      if (activeTab === 'suggest') {
        setSuggestions(data.suggestions || []);
      } else {
        setRedesignedImage(data.imageUrl || data.image || data.redesignedImage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process request');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 text-white min-h-screen p-4 md:p-8">
      {/* Background Image Overlay */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <img 
          src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1920&q=80&auto=format&fit=crop" 
          alt="Interior design background" 
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900/80 via-purple-900/40 to-gray-900/80"></div>
      </div>
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Hero Header */}
        <div className="relative mb-8 md:mb-12 rounded-2xl overflow-hidden border border-gray-700/50 shadow-2xl">
          {/* Hero Background Image */}
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1920&q=80&auto=format&fit=crop" 
              alt="Beautiful interior design" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900/70 via-purple-900/60 to-gray-900/70"></div>
          </div>
          
          {/* Hero Content */}
          <div className="relative z-10 text-center py-12 md:py-16 px-6">
            {/* Decorative background circles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-0 left-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl"></div>
              <div className="absolute top-0 right-1/4 w-64 h-64 bg-pink-500/20 rounded-full blur-3xl"></div>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-purple-600 text-transparent bg-clip-text mb-3 animate-pulse">
              DreamSpace AI
            </h1>
            <p className="text-gray-200 text-lg md:text-xl max-w-2xl mx-auto mb-2">
              Transform your space with the power of artificial intelligence ✨
            </p>
            <p className="text-gray-400 text-sm">
              Upload • Customize • Transform in seconds
            </p>
          </div>
        </div>

        {/* Feature Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-700/50 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
            </span>
            <span className="text-sm font-medium text-purple-300">4 Powerful AI Modes</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg shadow-purple-500/50'
                  : 'bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700'
              }`}
            >
              <div className="text-2xl mb-1">{tab.icon}</div>
              <div className="font-semibold text-sm md:text-base">{tab.label}</div>
              <div className="text-xs text-gray-300 mt-1 hidden md:block">{tab.desc}</div>
            </button>
          ))}
        </div>

        {/* Main Content Card */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 md:p-8 shadow-2xl mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload - Common for all tabs */}
            <div>
              <label htmlFor="file" className="block text-sm font-medium mb-2 text-gray-200">
                📸 Upload Room Photo
              </label>
              <div className="relative">
                <input
                  id="file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-4 bg-gray-900/50 border-2 border-gray-600 rounded-xl file:mr-4 file:py-2 file:px-6 file:rounded-lg file:border-0 file:bg-gradient-to-r file:from-purple-600 file:to-pink-600 file:text-white file:font-semibold file:cursor-pointer hover:file:from-purple-700 hover:file:to-pink-700 transition cursor-pointer hover:border-purple-500"
                />
              </div>
            </div>

            {/* Tab-specific content */}
            {activeTab === 'redesign' && (
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium mb-2 text-gray-200">
                  🎨 Design Prompt
                </label>
                <input
                  id="prompt"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Modern minimalist with warm wooden tones and plants"
                  className="w-full px-4 py-4 bg-gray-900/50 border-2 border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition placeholder-gray-500"
                />
              </div>
            )}

            {activeTab === 'suggest' && (
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-2 text-purple-300">💡 AI Suggestion Mode</h3>
                <p className="text-gray-300 text-sm">
                  Upload your room photo and let our AI analyze it to provide personalized design suggestions and ideas tailored to your space.
                </p>
              </div>
            )}

            {activeTab === 'customization' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-200">🎭 Style</label>
                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900/50 border-2 border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition"
                  >
                    <option value="">Select a style...</option>
                    {styleOptions.map((style) => (
                      <option key={style} value={style}>{style}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-200">🎨 Color Palette</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900/50 border-2 border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition"
                  >
                    <option value="">Select colors...</option>
                    {colorOptions.map((color) => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-200">🪑 Furniture Type</label>
                  <select
                    value={selectedFurniture}
                    onChange={(e) => setSelectedFurniture(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900/50 border-2 border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition"
                  >
                    <option value="">Select furniture...</option>
                    {furnitureOptions.map((furniture) => (
                      <option key={furniture} value={furniture}>{furniture}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'custom-prompt' && (
              <div>
                <label htmlFor="custom-prompt" className="block text-sm font-medium mb-2 text-gray-200">
                  ✨ Advanced Custom Prompt
                </label>
                <textarea
                  id="custom-prompt"
                  value={customPromptText}
                  onChange={(e) => setCustomPromptText(e.target.value)}
                  placeholder="Describe your vision in detail... Include colors, materials, lighting, atmosphere, and any specific elements you want."
                  rows={5}
                  className="w-full px-4 py-4 bg-gray-900/50 border-2 border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition placeholder-gray-500 resize-none"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-900/50 border-2 border-red-600 text-red-200 px-4 py-3 rounded-xl flex items-center gap-3 animate-pulse">
                <span className="text-xl">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-xl font-bold text-lg hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-purple-500/50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </span>
              ) : (
                `Generate ${tabs.find(t => t.id === activeTab)?.label}`
              )}
            </button>
          </form>
        </div>

        {/* Results Area */}
        {activeTab === 'suggest' && suggestions.length > 0 ? (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 md:p-8 shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text">
              💡 AI Suggestions
            </h2>
            <div className="space-y-4">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="bg-gray-900/50 border border-purple-700/30 rounded-xl p-4 hover:border-purple-500 transition-all duration-300"
                >
                  <p className="text-gray-200">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Original Image Column */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 shadow-2xl">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span>📷</span> Original
              </h2>
              {originalImage ? (
                <img
                  src={originalImage}
                  alt="Original room"
                  className="w-full rounded-xl border-2 border-gray-600 shadow-lg hover:shadow-xl transition-shadow duration-300"
                />
              ) : (
                <div className="w-full aspect-square bg-gradient-to-br from-gray-900/50 to-purple-900/20 border-2 border-dashed border-gray-600 rounded-xl flex items-center justify-center relative overflow-hidden group">
                  {/* Background Image */}
                  <img 
                    src="https://images.unsplash.com/photo-1556909114-36694dd9a9f5?w=800&q=80&auto=format&fit=crop" 
                    alt="Sample room" 
                    className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-900/50 to-purple-900/30"></div>
                  <div className="text-center relative z-10">
                    <svg className="w-16 h-16 mx-auto mb-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-500 font-medium">No image uploaded</p>
                    <p className="text-gray-600 text-xs mt-1">Upload your room photo above</p>
                  </div>
                </div>
              )}
            </div>

            {/* Redesigned Image Column */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6 shadow-2xl">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span>✨</span> Result
              </h2>
              {isLoading ? (
                <div className="w-full aspect-square bg-gradient-to-br from-purple-900/30 to-pink-900/30 border-2 border-purple-600 rounded-xl flex items-center justify-center">
                  <div className="text-center">
                    <div className="inline-block w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-purple-300 font-semibold animate-pulse">Creating your dream space...</p>
                  </div>
                </div>
              ) : redesignedImage ? (
                <img
                  src={redesignedImage}
                  alt="Redesigned room"
                  className="w-full rounded-xl border-2 border-purple-600 shadow-lg shadow-purple-900/50 hover:shadow-purple-700/70 transition-all duration-300 hover:scale-[1.02]"
                />
              ) : (
                <div className="w-full aspect-square bg-gradient-to-br from-gray-900/50 to-pink-900/20 border-2 border-dashed border-purple-600/30 rounded-xl flex items-center justify-center relative overflow-hidden group">
                  {/* Background Image */}
                  <img 
                    src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80&auto=format&fit=crop" 
                    alt="Redesigned room example" 
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-45 transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-900/60 to-pink-900/40"></div>
                  <div className="absolute inset-0">
                    <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl animate-pulse"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                  </div>
                  <div className="text-center relative z-10">
                    <svg className="w-20 h-20 mx-auto mb-3 text-purple-500/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                    <p className="text-gray-400 font-medium mb-1">Your result will appear here</p>
                    <p className="text-gray-600 text-xs">AI-powered transformation ✨</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 pb-4">
          <div className="flex items-center justify-center gap-3">
            {/* Custom Cursor Logo SVG */}
            <div className="bg-white rounded-lg p-2 shadow-lg">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="cursorLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                <path 
                  d="M4 3L11 20L13.5 13.5L20 11L4 3Z" 
                  fill="url(#cursorLogoGradient)" 
                  stroke="url(#cursorLogoGradient)" 
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-gray-400 text-lg font-bold">
              Powered by <span className="bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text font-bold">Cursor</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
