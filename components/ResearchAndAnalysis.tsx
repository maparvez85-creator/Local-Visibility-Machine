
import React, { useState, useRef } from 'react';
import type { BusinessProfile } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { TextArea } from './ui/TextArea';
import { groundedSearch, analyzeImage, quickTask } from '../services/geminiService';

interface ResearchAndAnalysisProps {
  profile: BusinessProfile;
}

type Tool = 'search' | 'analyze-image' | 'quick-task';

const downloadFile = (content: string, fileName: string, mimeType: string = 'text/plain') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const ResearchAndAnalysis: React.FC<ResearchAndAnalysisProps> = ({ profile }) => {
  const [activeTool, setActiveTool] = useState<Tool>('search');
  
  // States for Grounded Search
  const [query, setQuery] = useState('');
  const [useMaps, setUseMaps] = useState(false);
  const [searchResult, setSearchResult] = useState<{text: string, sources: any[]}>({text: '', sources: []});
  const [isSearching, setIsSearching] = useState(false);

  // States for Image Analysis
  const [analysisPrompt, setAnalysisPrompt] = useState('');
  const [imageToAnalyze, setImageToAnalyze] = useState<{file: File, url: string} | null>(null);
  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const analysisFileInputRef = useRef<HTMLInputElement>(null);

  // States for Quick Task
  const [quickPrompt, setQuickPrompt] = useState('');
  const [quickResult, setQuickResult] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  const [error, setError] = useState('');
  
  const handleSearch = async () => {
    if (!query) return;
    setIsSearching(true);
    setError('');
    setSearchResult({text: '', sources: []});
    try {
        let location;
        if (useMaps) {
            location = await new Promise<{lat: number, lng: number}>((resolve, reject) => {
                 navigator.geolocation.getCurrentPosition(
                    (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
                    (error) => reject(error)
                );
            });
        }
        const result = await groundedSearch(query, useMaps, location);
        setSearchResult(result);
    } catch (e) {
      setError('Failed to perform search. For Maps search, please allow location access.');
      console.error(e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAnalysisFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageToAnalyze({ file, url: URL.createObjectURL(file) });
      setAnalysisResult('');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = error => reject(error);
      });
  };

  const handleAnalyzeImage = async () => {
    if (!imageToAnalyze || !analysisPrompt) return;
    setIsAnalyzing(true);
    setError('');
    setAnalysisResult('');
    try {
        const base64Image = await fileToBase64(imageToAnalyze.file);
        const result = await analyzeImage(base64Image, imageToAnalyze.file.type, analysisPrompt);
        setAnalysisResult(result);
    } catch(e) {
        setError('Failed to analyze image.');
        console.error(e);
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleQuickTask = async () => {
      if (!quickPrompt) return;
      setIsExecuting(true);
      setError('');
      setQuickResult('');
      try {
          const result = await quickTask(quickPrompt);
          setQuickResult(result);
      } catch(e) {
          setError('Failed to execute task.');
          console.error(e);
      } finally {
          setIsExecuting(false);
      }
  };

  const renderTool = () => {
    switch (activeTool) {
      case 'search':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-text-primary">Grounded Search</h3>
            <p className="text-text-secondary">Get up-to-date, factual information by grounding Gemini's responses in Google Search or Google Maps data.</p>
            <Input placeholder="e.g., 'Latest trends in home plumbing for 2024'" value={query} onChange={e => setQuery(e.target.value)} />
            <div className="flex items-center">
                <input type="checkbox" id="useMaps" checked={useMaps} onChange={e => setUseMaps(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent" />
                <label htmlFor="useMaps" className="ml-2 block text-sm text-text-secondary">Use Google Maps (requires location)</label>
            </div>
            <Button onClick={handleSearch} isLoading={isSearching}>Search</Button>
            {searchResult.text && (
                <div className="mt-4 space-y-4">
                    <pre className="bg-base-100 p-4 rounded-md text-text-secondary whitespace-pre-wrap font-mono text-sm">{searchResult.text}</pre>
                    {searchResult.sources.length > 0 && (
                        <div>
                            <h4 className="font-bold">Sources:</h4>
                            <ul className="list-disc list-inside text-sm">
                                {searchResult.sources.map((source, index) => (
                                    <li key={index}>
                                        <a href={source.web?.uri || source.maps?.uri} target="_blank" rel="noopener noreferrer" className="text-brand-accent hover:underline">{source.web?.title || source.maps?.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <Button onClick={() => {
                        let content = `Query: ${query}\n\n---\n\n${searchResult.text}\n\n---\n\nSources:\n`;
                        searchResult.sources.forEach(source => {
                            content += `- ${source.web?.title || source.maps?.title}: ${source.web?.uri || source.maps?.uri}\n`;
                        });
                        downloadFile(content, 'search-result.txt');
                    }}>Download Result</Button>
                </div>
            )}
          </div>
        );
      case 'analyze-image':
        return (
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-text-primary">Analyze Image Content</h3>
                <p className="text-text-secondary">Upload an image of a competitor's ad, a job site, or marketing material and ask Gemini to analyze it for you.</p>
                <Button onClick={() => analysisFileInputRef.current?.click()}>Upload Image for Analysis</Button>
                <input type="file" ref={analysisFileInputRef} onChange={handleAnalysisFileChange} accept="image/*" className="hidden" />
                {imageToAnalyze && <img src={imageToAnalyze.url} alt="To Analyze" className="mt-4 rounded-lg max-w-sm h-auto mx-auto"/>}
                {imageToAnalyze && (
                    <>
                        <TextArea placeholder={`e.g., 'What are the key selling points in this ad?' or 'Identify potential safety hazards in this photo.'`} value={analysisPrompt} onChange={e => setAnalysisPrompt(e.target.value)} />
                        <Button onClick={handleAnalyzeImage} isLoading={isAnalyzing}>Analyze Image</Button>
                    </>
                )}
                {analysisResult && (
                  <div className="mt-4">
                    <pre className="bg-base-100 p-4 rounded-md text-text-secondary whitespace-pre-wrap font-mono text-sm">{analysisResult}</pre>
                    <Button onClick={() => downloadFile(analysisResult, 'image-analysis.txt')} className="mt-2">Download Analysis</Button>
                  </div>
                )}
            </div>
        );
      case 'quick-task':
        return (
             <div className="space-y-4">
                <h3 className="text-xl font-bold text-text-primary">Quick Task with Gemini Flash-Lite</h3>
                <p className="text-text-secondary">For fast, simple tasks. Rewrite a sentence, generate a headline, or brainstorm keywords.</p>
                <TextArea placeholder={`e.g., 'Rewrite this for a more professional tone: We fix pipes real good.'`} value={quickPrompt} onChange={e => setQuickPrompt(e.target.value)} />
                <Button onClick={handleQuickTask} isLoading={isExecuting}>Execute</Button>
                {quickResult && (
                  <div className="mt-4">
                    <pre className="bg-base-100 p-4 rounded-md text-text-secondary whitespace-pre-wrap font-mono text-sm">{quickResult}</pre>
                    <Button onClick={() => downloadFile(quickResult, 'quick-task-result.txt')} className="mt-2">Download Result</Button>
                  </div>
                )}
            </div>
        );
    }
  };
  
  return (
    <Card>
      <div className="flex border-b border-base-300 mb-4">
        <button onClick={() => setActiveTool('search')} className={`px-4 py-2 ${activeTool === 'search' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Grounded Search</button>
        <button onClick={() => setActiveTool('analyze-image')} className={`px-4 py-2 ${activeTool === 'analyze-image' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Analyze Image</button>
        <button onClick={() => setActiveTool('quick-task')} className={`px-4 py-2 ${activeTool === 'quick-task' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Quick Task</button>
      </div>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      {renderTool()}
    </Card>
  );
};
