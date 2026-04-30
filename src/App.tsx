import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Upload, 
  Copy, 
  Share2, 
  Check, 
  Trash2, 
  Loader2,
  Youtube,
  Facebook,
  Flame,
  MessageSquare,
  Hash,
  Image as ImageIcon,
  Video,
  Clapperboard,
  RotateCcw,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateViralContent, generateAIPrompts, type GenerationResult, type PromptResult } from './lib/gemini';

type Tab = 'content' | 'prompts';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('content');
  const [topic, setTopic] = useState('');
  const [media, setMedia] = useState<{ data: string; type: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [promptResult, setPromptResult] = useState<PromptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<'en' | 'bn'>('en');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setMedia({
          data: reader.result as string,
          type: file.type,
          name: file.name
        });
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!topic && activeTab === 'prompts') {
      setError('Please provide a topic or idea.');
      return;
    }
    if (!topic && !media && activeTab === 'content') {
      setError('Please provide a topic or upload a media file.');
      return;
    }

    setLoading(true);
    setError(null);
    
    if (activeTab === 'content') {
      setResult(null);
      try {
        const data = await generateViralContent(topic, media?.data, media?.type);
        setResult(data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      setPromptResult(null);
      try {
        const data = await generateAIPrompts(topic);
        setPromptResult(data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const shareContent = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Viral Content Booster AI',
          text: text,
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      copyToClipboard(text, 'share');
    }
  };

  const clearMedia = () => {
    setMedia(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const contentPlaceholder = activeTab === 'content' 
    ? "What's your video topic? (e.g. Travel to Bali, Cooking Pasta...)"
    : "Describe your idea for an image or video... (e.g. A futuristic city in rain)";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col max-w-md mx-auto relative shadow-2xl">
      {/* Header */}
      <header className="p-6 pt-10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-accent p-2 rounded-lg shadow-lg shadow-red-600/40">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Content Booster <span className="text-accent underline decoration-red-900/50">AI</span>
            </h1>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex p-1 bg-zinc-900 rounded-xl">
          <button
            onClick={() => setActiveTab('content')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${activeTab === 'content' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <Flame className="w-4 h-4" />
            <span className="text-sm font-medium">Viral Boost</span>
          </button>
          <button
            onClick={() => setActiveTab('prompts')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${activeTab === 'prompts' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Prompt Gen</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6 overflow-y-auto pb-24">
        {/* Input Section */}
        <section className="space-y-4">
          <div className="glass-card !p-4 bg-zinc-900/80 border-accent/20">
            <textarea
              placeholder={contentPlaceholder}
              className="w-full bg-transparent border-none focus:ring-0 resize-none h-24 text-zinc-200 placeholder-zinc-500"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            
            {activeTab === 'content' ? (
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                  id="upload-btn"
                >
                  <Upload className="w-5 h-5" />
                  <span className="text-sm">Photo/Video</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,video/*"
                  className="hidden" 
                />

                {media && (
                  <div className="flex items-center gap-2 bg-zinc-800/50 px-3 py-1 rounded-full">
                    <span className="text-xs text-zinc-300 truncate max-w-[100px]">{media.name}</span>
                    <button onClick={clearMedia} className="text-zinc-500 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
               <div className="mt-2 pt-2 border-t border-zinc-800 flex justify-end">
                 <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">Smart AI Logic Engine</span>
               </div>
            )}
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary"
            id="generate-button"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {activeTab === 'content' ? <Flame className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                Generate {activeTab === 'content' ? 'Viral Content' : 'AI Prompts'}
              </>
            )}
          </button>
        </section>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-100 text-center text-sm"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'content' && result && (
              <motion.div
                key="content-result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-accent" />
                    Viral Results
                  </h2>
                </div>

                <ResultCard
                  title="YouTube / Facebook Title"
                  icon={<Youtube className="w-5 h-5 text-red-500" />}
                  content={result.title}
                  id="result-title"
                  onCopy={() => copyToClipboard(result.title, 'title')}
                  onShare={() => shareContent(result.title)}
                  isCopied={copiedField === 'title'}
                />

                <ResultCard
                  title="Attention Hook"
                  icon={<Flame className="w-5 h-5 text-orange-500" />}
                  content={result.hookLine}
                  id="result-hook"
                  onCopy={() => copyToClipboard(result.hookLine, 'hook')}
                  onShare={() => shareContent(result.hookLine)}
                  isCopied={copiedField === 'hook'}
                />

                <div className="glass-card space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                    <h3 className="font-semibold">Viral Captions</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-zinc-500">English</span>
                        <button 
                          onClick={() => copyToClipboard(result.captionEnglish, 'caption-en')}
                          className="copy-btn"
                          id="copy-en-caption"
                        >
                          {copiedField === 'caption-en' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-sm text-zinc-200 leading-relaxed">{result.captionEnglish}</p>
                    </div>

                    <div className="pt-4 border-t border-zinc-800/50">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-zinc-500">Bangla</span>
                        <button 
                          onClick={() => copyToClipboard(result.captionBangla, 'caption-bn')}
                          className="copy-btn"
                          id="copy-bn-caption"
                        >
                          {copiedField === 'caption-bn' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-sm text-zinc-200 leading-relaxed font-bangla">{result.captionBangla}</p>
                    </div>
                  </div>
                </div>

                <div className="glass-card">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Hash className="w-5 h-5 text-purple-500" />
                      <h3 className="font-semibold">Trending Hashtags</h3>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(result.hashtags.join(' '), 'hashtags')}
                      className="copy-btn"
                      id="copy-hashtags"
                    >
                      {copiedField === 'hashtags' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((tag, i) => (
                      <span key={i} className="px-3 py-1 bg-zinc-800 rounded-full text-xs text-accent font-medium">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'prompts' && promptResult && (
              <motion.div
                key="prompt-result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-accent" />
                    AI Prompt Suite
                  </h2>
                  <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
                    <button 
                      onClick={() => setActiveLang('en')}
                      className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${activeLang === 'en' ? 'bg-accent text-white' : 'text-zinc-500'}`}
                    >
                      EN
                    </button>
                    <button 
                      onClick={() => setActiveLang('bn')}
                      className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${activeLang === 'bn' ? 'bg-accent text-white' : 'text-zinc-500'}`}
                    >
                      BN
                    </button>
                  </div>
                </div>

                <ResultCard
                  title="Detailed Image Prompt"
                  icon={<ImageIcon className="w-5 h-5 text-emerald-500" />}
                  content={promptResult.imagePrompt[activeLang]}
                  id="result-img-prompt"
                  onCopy={() => copyToClipboard(promptResult.imagePrompt[activeLang], 'img-prompt')}
                  onShare={() => shareContent(promptResult.imagePrompt[activeLang])}
                  isCopied={copiedField === 'img-prompt'}
                />

                <ResultCard
                  title="Advanced Video Prompt"
                  icon={<Video className="w-5 h-5 text-blue-500" />}
                  content={promptResult.videoPrompt[activeLang]}
                  id="result-vid-prompt"
                  onCopy={() => copyToClipboard(promptResult.videoPrompt[activeLang], 'vid-prompt')}
                  onShare={() => shareContent(promptResult.videoPrompt[activeLang])}
                  isCopied={copiedField === 'vid-prompt'}
                />

                <div className="glass-card space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                    <Clapperboard className="w-5 h-5 text-amber-500" />
                    <h3 className="font-semibold">Short Scene Prompts</h3>
                  </div>
                  <div className="space-y-4">
                    {promptResult.scenes.map((scene, i) => (
                      <div key={i} className="relative group p-3 bg-zinc-800/30 rounded-xl border border-zinc-800 hover:border-accent/30 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <p className={`text-sm text-zinc-200 leading-relaxed ${activeLang === 'bn' ? 'font-bangla' : ''}`}>
                            <span className="text-accent font-bold mr-2">Scene {i + 1}:</span>
                            {scene[activeLang]}
                          </p>
                          <button 
                            onClick={() => copyToClipboard(scene[activeLang], `scene-${i}`)}
                            className="copy-btn shrink-0"
                          >
                            {copiedField === `scene-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleGenerate}
                  className="flex items-center justify-center gap-2 w-full py-3 text-zinc-400 hover:text-white transition-colors border border-dashed border-zinc-800 rounded-xl hover:bg-zinc-900"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-xs font-semibold">Regenerate Prompt Variations</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-zinc-500 text-sm border-t border-zinc-900 bg-black/90 backdrop-blur sticky bottom-0">
        <div className="flex items-center justify-center gap-4 mb-2">
          <Languages className="w-4 h-4 text-zinc-700" />
          <span className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest">Universal Language Support</span>
        </div>
        <p>Made by <span className="text-zinc-300 font-medium italic">Sheikh Forid</span></p>
      </footer>
    </div>
  );
}

function ResultCard({ title, icon, content, id, onCopy, onShare, isCopied }: any) {
  return (
    <div className="glass-card group" id={id}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-tight">{title}</h3>
        </div>
        <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onCopy} className="copy-btn" title="Copy Content">
            {isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
          <button onClick={onShare} className="copy-btn" title="Share Content">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-lg font-medium leading-snug text-zinc-100">{content}</p>
      <div className="mt-3 flex justify-end">
         <button onClick={onCopy} className="md:hidden flex items-center gap-1.5 px-3 py-1 bg-zinc-800 rounded-md text-[10px] font-bold text-zinc-400">
            {isCopied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
         </button>
      </div>
    </div>
  );
}

