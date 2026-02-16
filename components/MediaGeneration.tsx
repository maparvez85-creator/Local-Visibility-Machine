
import React, { useState, useRef, useEffect } from 'react';
import type { BusinessProfile, AspectRatio, VideoAspectRatio } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { TextArea } from './ui/TextArea';
import { Select } from './ui/Select';
import { generateImage, editImage, generateVideo } from '../services/geminiService';

interface MediaGenerationProps {
  profile: BusinessProfile;
}

type Tool = 'generate-image' | 'edit-image' | 'generate-video';

const downloadUrl = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

export const MediaGeneration: React.FC<MediaGenerationProps> = ({ profile }) => {
  const [activeTool, setActiveTool] = useState<Tool>('generate-image');
  
  // States for Image Generation
  const [imagePrompt, setImagePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImageUrl, setGeneratedImageUrl] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // States for Image Editing
  const [editPrompt, setEditPrompt] = useState('');
  const [originalImage, setOriginalImage] = useState<{file: File, url: string} | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState('');
  const [isEditingImage, setIsEditingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States for Video Generation
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspectRatio, setVideoAspectRatio] = useState<VideoAspectRatio>('16:9');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState('');
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isKeySelected, setIsKeySelected] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    // Check for Veo API key when the component mounts or the tool changes
    const checkApiKey = async () => {
        if (activeTool === 'generate-video') {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsKeySelected(hasKey);
        }
    };
    checkApiKey();
  }, [activeTool]);

  const handleSelectKey = async () => {
    await window.aistudio.openSelectKey();
    // Assume selection is successful to avoid race conditions.
    setIsKeySelected(true); 
  };
  
  const handleGenerateImage = async () => {
    if (!imagePrompt) return;
    setIsGeneratingImage(true);
    setError('');
    setGeneratedImageUrl('');
    try {
      const url = await generateImage(imagePrompt, aspectRatio);
      setGeneratedImageUrl(url);
    } catch (e) {
      setError('Failed to generate image. Please check your API key.');
      console.error(e);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage({ file, url: URL.createObjectURL(file) });
      setEditedImageUrl('');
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

  const handleEditImage = async () => {
    if (!originalImage || !editPrompt) return;
    setIsEditingImage(true);
    setError('');
    setEditedImageUrl('');
    try {
        const base64Image = await fileToBase64(originalImage.file);
        const url = await editImage(base64Image, originalImage.file.type, editPrompt);
        setEditedImageUrl(url);
    } catch(e) {
        setError('Failed to edit image. Please check your API key.');
        console.error(e);
    } finally {
        setIsEditingImage(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!videoPrompt) return;
    setIsGeneratingVideo(true);
    setError('');
    setGeneratedVideoUrl('');
    try {
        const url = await generateVideo(videoPrompt, videoAspectRatio);
        setGeneratedVideoUrl(url);
    } catch(e: any) {
        if (e.message?.includes('Requested entity was not found')) {
             setError('API Key error. Please re-select your key.');
             setIsKeySelected(false);
        } else {
            setError('Failed to generate video. This can take several minutes. Please try again.');
        }
        console.error(e);
    } finally {
        setIsGeneratingVideo(false);
    }
  };
  
  const renderTool = () => {
    switch (activeTool) {
      case 'generate-image':
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-text-primary">Generate Image with Imagen</h3>
            <p className="text-text-secondary">Create high-quality, branded images for your social media posts, website, or local ads.</p>
            <TextArea placeholder={`e.g., A professional photo of a smiling plumber from ${profile.name} fixing a sink in a modern kitchen.`} value={imagePrompt} onChange={(e) => setImagePrompt(e.target.value)} />
            <Select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}>
                <option value="1:1">Square (1:1)</option>
                <option value="16:9">Landscape (16:9)</option>
                <option value="9:16">Portrait (9:16)</option>
                <option value="4:3">Standard (4:3)</option>
                <option value="3:4">Tall (3:4)</option>
            </Select>
            <Button onClick={handleGenerateImage} isLoading={isGeneratingImage}>Generate Image</Button>
            {generatedImageUrl && (
              <div className="mt-4">
                <img src={generatedImageUrl} alt="Generated" className="rounded-lg max-w-full h-auto" />
                <Button onClick={() => downloadUrl(generatedImageUrl, `generated-image-${Date.now()}.jpg`)} className="mt-2">
                  Download Image
                </Button>
              </div>
            )}
          </div>
        );
      case 'edit-image':
        return (
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-text-primary">Edit Image with Gemini</h3>
                 <p className="text-text-secondary">Upload a photo and use text prompts to make powerful edits. Perfect for refining your marketing materials.</p>
                <Button onClick={() => fileInputRef.current?.click()}>Upload Image</Button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                {originalImage && (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 items-start">
                       <div>
                            <p className="text-center text-sm font-semibold text-text-secondary mb-2">Original</p>
                           <img src={originalImage.url} alt="Original" className="rounded-lg w-full h-auto"/>
                       </div>
                       <div>
                            <p className="text-center text-sm font-semibold text-text-secondary mb-2">Edited</p>
                            {isEditingImage && <div className="border-2 border-dashed border-base-300 rounded-lg flex items-center justify-center text-text-secondary h-full min-h-[200px] animate-pulse">Editing...</div>}
                            {!isEditingImage && editedImageUrl ? (
                                <>
                                    <img src={editedImageUrl} alt="Edited" className="rounded-lg w-full h-auto"/>
                                    <Button onClick={() => downloadUrl(editedImageUrl, `edited-image-${Date.now()}.png`)} className="mt-2 w-full">
                                        Download Edited Image
                                    </Button>
                                </>
                            ) : (
                               !isEditingImage && <div className="border-2 border-dashed border-base-300 rounded-lg flex items-center justify-center text-text-secondary h-full min-h-[200px]">Edited image will appear here</div>
                            )}
                       </div>
                   </div>
                )}
                {originalImage && (
                    <>
                        <TextArea placeholder="e.g., 'Add a retro filter' or 'Remove the person in the background'" value={editPrompt} onChange={e => setEditPrompt(e.target.value)} />
                        <Button onClick={handleEditImage} isLoading={isEditingImage} disabled={!editPrompt}>Edit Image</Button>
                    </>
                )}
            </div>
        );
      case 'generate-video':
        if (!isKeySelected) {
            return (
                <div className="text-center">
                    <h3 className="text-xl font-bold text-text-primary">Generate Video with Veo</h3>
                    <p className="text-text-secondary my-4">Video generation with Veo requires selecting an API key. This enables project-based billing for video generation services.</p>
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-brand-accent hover:underline mb-4 block">Learn more about billing.</a>
                    <Button onClick={handleSelectKey}>Select API Key</Button>
                </div>
            );
        }
        return (
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-text-primary">Generate Video with Veo</h3>
                <p className="text-text-secondary">Create stunning, short-form videos from a simple text prompt. Ideal for creating engaging TikToks and Reels.</p>
                <TextArea placeholder={`e.g., A cinematic shot of a ${profile.type} from ${profile.name} arriving at a house in ${profile.city}.`} value={videoPrompt} onChange={(e) => setVideoPrompt(e.target.value)} />
                <Select value={videoAspectRatio} onChange={(e) => setVideoAspectRatio(e.target.value as VideoAspectRatio)}>
                    <option value="16:9">Landscape (16:9)</option>
                    <option value="9:16">Portrait (9:16)</option>
                </Select>
                <Button onClick={handleGenerateVideo} isLoading={isGeneratingVideo}>Generate Video</Button>
                {isGeneratingVideo && <p className="text-text-secondary text-center mt-2">Video generation is in progress. This can take a few minutes. Please stay on this page.</p>}
                {generatedVideoUrl && (
                  <div className="mt-4">
                    <video src={generatedVideoUrl} controls className="rounded-lg w-full" />
                    <Button onClick={() => downloadUrl(generatedVideoUrl, `generated-video-${Date.now()}.mp4`)} className="mt-2">
                      Download Video
                    </Button>
                  </div>
                )}
            </div>
        );
    }
  };

  return (
    <Card>
      <div className="flex border-b border-base-300 mb-4">
        <button onClick={() => setActiveTool('generate-image')} className={`px-4 py-2 ${activeTool === 'generate-image' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Generate Image</button>
        <button onClick={() => setActiveTool('edit-image')} className={`px-4 py-2 ${activeTool === 'edit-image' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Edit Image</button>
        <button onClick={() => setActiveTool('generate-video')} className={`px-4 py-2 ${activeTool === 'generate-video' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Generate Video</button>
      </div>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      {renderTool()}
    </Card>
  );
};
