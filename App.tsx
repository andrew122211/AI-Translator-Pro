
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SUPPORTED_LANGUAGES, AD_CONFIG } from './constants';
import { TranslationResult, AdType } from './types';
import { translateText, playAudio, generateSpeech } from './services/geminiService';
import AdPlaceholder from './components/AdPlaceholder';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('ur');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [history, setHistory] = useState<TranslationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = sourceLang;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        setError("Microphone access denied or error occurred.");
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [sourceLang]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const source = SUPPORTED_LANGUAGES.find(l => l.code === sourceLang)?.name || 'Auto';
      const target = SUPPORTED_LANGUAGES.find(l => l.code === targetLang)?.name || 'English';
      
      const result = await translateText(inputText, source, target);
      setTranslatedText(result);
      
      const newEntry: TranslationResult = {
        originalText: inputText,
        translatedText: result,
        sourceLang,
        targetLang,
        timestamp: Date.now()
      };
      setHistory(prev => [newEntry, ...prev].slice(0, 10));
    } catch (err) {
      setError("Failed to translate. Please check your connection or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setError(null);
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleTTS = async (text: string, langCode: string) => {
    try {
      const langName = SUPPORTED_LANGUAGES.find(l => l.code === langCode)?.name || 'English';
      const audioData = await generateSpeech(text, langName);
      await playAudio(audioData);
    } catch (err) {
      setError("Text-to-speech failed.");
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* App Open Ad Slot */}
      <div className="bg-white shadow-sm py-2">
        <AdPlaceholder type={AdType.OPEN} />
      </div>

      <header className="bg-blue-600 text-white p-6 shadow-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <i className="fa-solid fa-language text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">AI Translator Pro</h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Gemini 3 Flash Powered
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Banner Ad */}
        <AdPlaceholder type={AdType.BANNER} />

        {/* Translation Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          <div className="grid md:grid-cols-2">
            {/* Input Section */}
            <div className="p-6 md:border-r border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <select 
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="bg-slate-50 border-none text-slate-700 text-sm font-semibold rounded-lg focus:ring-2 focus:ring-blue-500 p-2.5 outline-none cursor-pointer"
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
                <button 
                  onClick={handleVoiceInput}
                  className={`p-3 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  title="Voice Input"
                >
                  <i className={`fa-solid ${isListening ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
                </button>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type text here..."
                className="w-full h-48 resize-none bg-transparent text-xl font-medium focus:outline-none placeholder-slate-300"
              />
              <div className="flex justify-between items-center mt-4">
                <span className="text-xs text-slate-400">{inputText.length} characters</span>
                <button 
                  onClick={() => setInputText('')}
                  className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
                >
                  CLEAR
                </button>
              </div>
            </div>

            {/* Output Section */}
            <div className="p-6 bg-slate-50/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={swapLanguages}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-colors"
                    title="Swap Languages"
                  >
                    <i className="fa-solid fa-right-left"></i>
                  </button>
                  <select 
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="bg-white border-none text-slate-700 text-sm font-semibold rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 p-2.5 outline-none cursor-pointer"
                  >
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                  </select>
                </div>
                <button 
                  onClick={() => handleTTS(translatedText, targetLang)}
                  disabled={!translatedText}
                  className="p-3 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors disabled:opacity-50"
                  title="Listen Translation"
                >
                  <i className="fa-solid fa-volume-high"></i>
                </button>
              </div>
              <div className="h-48 overflow-y-auto">
                {isLoading ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-sm font-medium">Translating...</p>
                  </div>
                ) : (
                  <p className={`text-xl font-medium ${translatedText ? 'text-slate-800' : 'text-slate-300'}`}>
                    {translatedText || 'Translation will appear here'}
                  </p>
                )}
              </div>
              <div className="mt-4 flex justify-end">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(translatedText);
                    alert("Copied to clipboard!");
                  }}
                  disabled={!translatedText}
                  className="text-slate-400 hover:text-blue-600 disabled:opacity-30"
                >
                  <i className="fa-regular fa-copy mr-1"></i>
                  <span className="text-xs font-semibold">COPY</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-blue-600 border-t border-blue-500 flex justify-center">
            <button 
              onClick={handleTranslate}
              disabled={isLoading || !inputText.trim()}
              className="bg-white text-blue-600 font-bold px-12 py-3 rounded-2xl shadow-lg hover:bg-blue-50 transition-all transform active:scale-95 disabled:opacity-50 disabled:scale-100"
            >
              TRANSLATE NOW
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl flex items-center gap-3">
            <i className="fa-solid fa-circle-exclamation"></i>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Rewarded Ad Spot */}
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-center">
          <p className="text-xs font-semibold text-amber-600 mb-2 uppercase">Unlock Pro Voice Voices</p>
          <AdPlaceholder type={AdType.REWARDED} />
        </div>

        {/* History Section */}
        {history.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2 px-2">
              <i className="fa-solid fa-clock-rotate-left text-slate-400"></i>
              Recent Translations
            </h3>
            <div className="grid gap-3">
              {history.map((item, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-start group hover:border-blue-200 transition-colors">
                  <div className="space-y-1 flex-grow">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      <span>{SUPPORTED_LANGUAGES.find(l => l.code === item.sourceLang)?.name}</span>
                      <i className="fa-solid fa-arrow-right text-[8px]"></i>
                      <span>{SUPPORTED_LANGUAGES.find(l => l.code === item.targetLang)?.name}</span>
                    </div>
                    <p className="text-slate-600 text-sm italic">"{item.originalText}"</p>
                    <p className="text-slate-900 font-semibold">{item.translatedText}</p>
                  </div>
                  <button 
                    onClick={() => handleTTS(item.translatedText, item.targetLang)}
                    className="p-2 text-slate-300 hover:text-blue-500 transition-colors"
                  >
                    <i className="fa-solid fa-volume-low"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Native Ad Slot */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold">SPONSORED</span>
            <span className="text-[10px] text-slate-400">Native Ad Placement</span>
          </div>
          <AdPlaceholder type={AdType.NATIVE} />
          <div className="mt-3 text-center">
            <h4 className="text-sm font-bold text-slate-700">Native Ad Preview</h4>
            <p className="text-xs text-slate-500">Your custom native ad content would appear here in a mobile environment.</p>
          </div>
        </div>

      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-4 mt-12">
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-blue-600 opacity-60">
            <i className="fa-solid fa-language text-xl"></i>
            <span className="font-bold text-sm tracking-widest uppercase">AI Translator Pro</span>
          </div>
          <p className="text-xs text-slate-400 text-center max-w-md leading-relaxed">
            This application uses the advanced Gemini 3 Flash model for high-accuracy translation. 
            AdMob IDs are integrated for mobile wrappers.
          </p>
          <div className="flex gap-4">
             <span className="px-2 py-1 bg-slate-100 text-slate-500 rounded text-[10px] font-mono">APP ID: {AD_CONFIG.appId}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
