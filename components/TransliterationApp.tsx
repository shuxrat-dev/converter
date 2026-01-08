import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { processDocx } from '../utils/docxProcessor';
import { generateDocumentSummary } from '../services/geminiService';
import { AppState, AiSummary } from '../types';
import { 
  Upload, 
  FileText, 
  ArrowRight, 
  Download, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const TransliterationApp: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [summary, setSummary] = useState<AiSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setState(AppState.IDLE);
      setResultBlob(null);
      setSummary(null);
      setErrorMsg('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: false
  });

  const handleProcess = async () => {
    if (!file) return;

    setState(AppState.PROCESSING);
    try {
      // 1. Process DOCX locally
      const { blob, textSample } = await processDocx(file);
      setResultBlob(blob);

      // 2. Analyze with Gemini (Fire and forget, or await?)
      // We await it to show everything nicely together, or we could load it lazily.
      // Let's do it in parallel but don't block the download if AI fails.
      
      try {
        if (textSample.length > 50) {
          const aiResult = await generateDocumentSummary(textSample);
          setSummary(aiResult);
        }
      } catch (aiError) {
        console.warn("AI Analysis failed, but conversion succeeded", aiError);
      }

      setState(AppState.COMPLETED);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to process the document. Please ensure it is a valid .docx file.");
      setState(AppState.ERROR);
    }
  };

  const downloadFile = () => {
    if (!resultBlob || !file) return;
    const url = URL.createObjectURL(resultBlob);
    const link = document.createElement('a');
    link.href = url;
    // Insert "latin_" prefix
    link.download = `latin_${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setState(AppState.IDLE);
    setResultBlob(null);
    setSummary(null);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 mb-4">
          <RefreshCw className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
          Uzbek Script Converter
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Instantly convert your Cyrillic Uzbek <code className="bg-slate-200 px-1.5 py-0.5 rounded text-sm font-mono">.docx</code> files 
          to Latin script. Formatting preserved. Powered by advanced processing logic and Gemini AI.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* State: IDLE or file selected but not processed */}
        {state === AppState.IDLE && !resultBlob && (
          <div className="p-8 sm:p-12">
            {!file ? (
              <div 
                {...getRootProps()} 
                className={`border-3 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ease-in-out
                  ${isDragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
                  }`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-blue-100 text-blue-600 rounded-full">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-slate-800">
                      Drag & drop your DOCX file here
                    </p>
                    <p className="text-slate-500 mt-2">
                      or click to browse from your computer
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl w-full max-w-md">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{file.name}</p>
                    <p className="text-sm text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button 
                    onClick={reset}
                    className="text-slate-400 hover:text-red-500 transition-colors text-sm font-medium"
                  >
                    Change
                  </button>
                </div>

                <button
                  onClick={handleProcess}
                  className="group relative inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 hover:shadow-lg hover:shadow-blue-200"
                >
                  Convert Document
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* State: PROCESSING */}
        {state === AppState.PROCESSING && (
          <div className="p-16 flex flex-col items-center justify-center text-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <h3 className="text-xl font-semibold text-slate-900">Processing Document...</h3>
            <p className="text-slate-500 mt-2">Reading file structure and transliterating text nodes.</p>
            <div className="mt-8 flex items-center gap-2 text-sm text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
              <Sparkles className="w-4 h-4" />
              <span>Analyzing content with Gemini AI</span>
            </div>
          </div>
        )}

        {/* State: COMPLETED */}
        {state === AppState.COMPLETED && (
          <div className="divide-y divide-slate-100">
            {/* Success Header */}
            <div className="p-8 bg-green-50/50 flex flex-col items-center text-center">
              <div className="p-3 bg-green-100 text-green-600 rounded-full mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Conversion Complete!</h3>
              <p className="text-slate-600 mt-2 mb-6">Your file has been successfully converted to Latin script.</p>
              
              <div className="flex gap-4">
                <button
                  onClick={downloadFile}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download Converted File
                </button>
                <button
                  onClick={reset}
                  className="inline-flex items-center px-6 py-3 bg-white text-slate-700 border border-slate-200 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Convert Another
                </button>
              </div>
            </div>

            {/* Gemini Analysis Section */}
            {summary && (
              <div className="p-8 bg-white">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h4 className="text-lg font-bold text-slate-900">AI Document Insights</h4>
                  <span className="text-xs font-medium px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">Gemini Powered</span>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Summary</h5>
                      <p className="text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                        {summary.summary}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Key Topics</h5>
                      <div className="flex flex-wrap gap-2">
                        {summary.keywords.map((k, i) => (
                          <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg">
                            #{k}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Tone</h5>
                      <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg">
                        {summary.sentiment}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* State: ERROR */}
        {state === AppState.ERROR && (
          <div className="p-8 flex flex-col items-center text-center">
            <div className="p-3 bg-red-100 text-red-600 rounded-full mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Something went wrong</h3>
            <p className="text-red-500 mt-2">{errorMsg}</p>
            <button
              onClick={reset}
              className="mt-6 px-6 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

      </div>

      <div className="text-center text-sm text-slate-400">
        <p>Your files are processed locally in your browser for maximum privacy.</p>
        <p className="mt-1">Only text extracts are sent to Gemini for summarization (if enabled).</p>
      </div>
    </div>
  );
};

export default TransliterationApp;
