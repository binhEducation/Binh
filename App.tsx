
import React, { useState, useCallback } from 'react';
import { analyzeVideo } from './services/geminiService';
import { ProcessStatus, ScriptResponse } from './types';

// Icons
const UploadIcon = () => (
  <svg className="w-12 h-12 mb-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Hãy chia nhỏ video này thành các phân cảnh chi tiết nhất có thể, bao gồm thời gian, hành động và mô tả bối cảnh.');
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [result, setResult] = useState<ScriptResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert("Video quá lớn. Vui lòng chọn video dưới 20MB để có trải nghiệm tốt nhất.");
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1];
        resolve(base64 || '');
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleProcess = async () => {
    if (!videoFile) return;

    setStatus(ProcessStatus.ANALYZING);
    setError(null);

    try {
      const base64 = await fileToBase64(videoFile);
      const data = await analyzeVideo(base64, videoFile.type, prompt);
      setResult(data);
      setStatus(ProcessStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Đã xảy ra lỗi trong quá trình phân tích.");
      setStatus(ProcessStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Video Script AI</h1>
          </div>
          <div className="text-xs font-medium text-slate-500 uppercase tracking-widest">Powered by Gemini 3</div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload & Config */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold mb-4 text-slate-700">1. Tải lên Video</h2>
            
            <div className="relative group">
              {!videoPreview ? (
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 transition-all">
                  <UploadIcon />
                  <span className="text-sm text-slate-600 font-medium">Nhấn để tải hoặc kéo thả video</span>
                  <span className="text-xs text-slate-400 mt-2">MP4, MOV, WebM (Tối đa 20MB)</span>
                  <input type="file" className="hidden" accept="video/*" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative rounded-xl overflow-hidden shadow-md">
                  <video src={videoPreview} className="w-full aspect-video bg-black" controls />
                  <button 
                    onClick={() => { setVideoPreview(null); setVideoFile(null); }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold mb-4 text-slate-700">2. Tùy chỉnh Prompt</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-32 p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              placeholder="Nhập yêu cầu phân tích cụ thể..."
            />
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              AI sẽ dựa trên yêu cầu này để trích xuất các thông tin quan trọng nhất từ video.
            </p>
          </section>

          <button
            onClick={handleProcess}
            disabled={!videoFile || status === ProcessStatus.ANALYZING}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg flex items-center justify-center space-x-2 ${
              !videoFile || status === ProcessStatus.ANALYZING
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 active:transform active:scale-95'
            }`}
          >
            {status === ProcessStatus.ANALYZING ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Đang phân tích kịch bản...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <span>Bắt đầu Trích xuất</span>
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm flex items-start space-x-3">
              <svg className="w-5 h-5 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-7">
          {!result && status !== ProcessStatus.ANALYZING && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 border-2 border-dashed border-slate-200 rounded-3xl">
              <svg className="w-20 h-20 mb-6 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="text-center font-medium">Kết quả phân tích kịch bản sẽ xuất hiện tại đây sau khi bạn nhấn "Bắt đầu Trích xuất"</p>
            </div>
          )}

          {status === ProcessStatus.ANALYZING && (
            <div className="space-y-6">
              <div className="animate-pulse bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
                <div className="h-8 bg-slate-100 rounded w-1/3"></div>
                <div className="h-4 bg-slate-100 rounded w-full"></div>
                <div className="h-4 bg-slate-100 rounded w-full"></div>
                <div className="h-4 bg-slate-100 rounded w-2/3"></div>
              </div>
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse bg-white p-6 rounded-2xl border border-slate-200 flex space-x-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-lg shrink-0"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-slate-100 rounded w-1/4"></div>
                      <div className="h-3 bg-slate-100 rounded w-full"></div>
                      <div className="h-3 bg-slate-100 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex items-center space-x-3 mb-6">
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Tổng quan</span>
                </div>
                <h1 className="text-3xl font-extrabold text-slate-800 mb-4">{result.title}</h1>
                <p className="text-slate-600 leading-relaxed text-lg italic">{result.summary}</p>
              </section>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-2">Chi tiết phân cảnh ({result.scenes.length})</h3>
                {result.scenes.map((scene, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors group">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded uppercase">Cảnh {idx + 1}</span>
                        <span className="text-indigo-600 font-mono text-sm font-bold">{scene.timestamp}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium italic">
                        {scene.setting}
                      </div>
                    </div>
                    
                    <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{scene.action}</h4>
                    <p className="text-slate-600 text-sm leading-relaxed">{scene.description}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-center pt-6">
                 <button 
                  onClick={() => window.print()}
                  className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-6 py-2 rounded-full text-sm font-bold flex items-center space-x-2 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  <span>In kịch bản</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer / Status bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between text-[11px] text-slate-400 z-50">
        <div>© 2024 Video Script AI - Trình phân tích video thông minh</div>
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <span className={`w-2 h-2 rounded-full mr-1.5 ${status === ProcessStatus.ANALYZING ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`}></span>
            API Status: Online
          </span>
          <span className="hidden sm:inline">Model: Gemini-3-Flash</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
