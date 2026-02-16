
import React, { useState, useRef } from 'react';
import type { BusinessProfile } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { TextArea } from './ui/TextArea';
import { generateSpeech, transcribeAudio } from '../services/geminiService';

interface AudioToolsProps {
  profile: BusinessProfile;
}

type Tool = 'tts' | 'transcription';

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

const downloadUrl = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

const downloadFile = (content: string, fileName: string, mimeType: string = 'text/plain') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    downloadUrl(url, fileName);
    URL.revokeObjectURL(url);
};

export const AudioTools: React.FC<AudioToolsProps> = ({ profile }) => {
    const [activeTool, setActiveTool] = useState<Tool>('tts');

    // TTS states
    const [ttsText, setTtsText] = useState('');
    const [audioUrl, setAudioUrl] = useState('');
    const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);

    // Transcription states
    const [isRecording, setIsRecording] = useState(false);
    const [transcribedText, setTranscribedText] = useState('');
    const [isTranscribing, setIsTranscribing] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const [error, setError] = useState('');
    
    const handleGenerateSpeech = async () => {
        if (!ttsText) return;
        setIsGeneratingSpeech(true);
        setError('');
        setAudioUrl('');
        try {
            const base64Audio = await generateSpeech(ttsText);
            const audioBytes = decode(base64Audio);
            const blob = new Blob([audioBytes], { type: 'audio/webm' }); // Use a common type
            setAudioUrl(URL.createObjectURL(blob));
        } catch (e) {
            setError('Failed to generate speech.');
            console.error(e);
        } finally {
            setIsGeneratingSpeech(false);
        }
    };

    const handleStartRecording = async () => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorderRef.current = new MediaRecorder(stream);
                mediaRecorderRef.current.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };
                mediaRecorderRef.current.onstop = handleTranscription;
                audioChunksRef.current = [];
                mediaRecorderRef.current.start();
                setIsRecording(true);
                setTranscribedText('');
                setError('');
            } catch (err) {
                setError('Microphone access was denied. Please enable it in your browser settings.');
                console.error('Error accessing microphone:', err);
            }
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsTranscribing(true);
        }
    };
    
    const handleTranscription = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        try {
            const text = await transcribeAudio(audioBlob);
            setTranscribedText(text);
        } catch(e) {
            setError('Failed to transcribe audio.');
            console.error(e);
        } finally {
            setIsTranscribing(false);
            audioChunksRef.current = [];
        }
    };

    const renderTool = () => {
        switch (activeTool) {
            case 'tts':
                return (
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-text-primary">Text-to-Speech</h3>
                        <p className="text-text-secondary">Convert text into natural-sounding speech for video voiceovers or accessibility.</p>
                        <TextArea placeholder={`e.g., Welcome to ${profile.name}! Your trusted ${profile.type} in ${profile.city}.`} value={ttsText} onChange={e => setTtsText(e.target.value)} />
                        <Button onClick={handleGenerateSpeech} isLoading={isGeneratingSpeech}>Generate Speech</Button>
                        {audioUrl && (
                            <div className="w-full mt-4 space-y-2">
                                <audio controls src={audioUrl} className="w-full" />
                                <Button onClick={() => downloadUrl(audioUrl, 'generated-speech.webm')} className="w-full">
                                    Download Audio
                                </Button>
                            </div>
                        )}
                    </div>
                );
            case 'transcription':
                return (
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-text-primary">Audio Transcription</h3>
                        <p className="text-text-secondary">Record a client testimonial, a project update, or a thought, and get an instant text transcription.</p>
                        {!isRecording ? (
                            <Button onClick={handleStartRecording} disabled={isTranscribing}>Start Recording</Button>
                        ) : (
                            <Button onClick={handleStopRecording} className="bg-red-600 hover:bg-red-700">Stop Recording</Button>
                        )}
                        {(isTranscribing || transcribedText) && (
                            <div className="mt-4">
                                <h4 className="font-bold mb-2">Transcription:</h4>
                                {isTranscribing ? <p className="text-text-secondary animate-pulse">Transcribing audio...</p> :
                                 (
                                     <>
                                        <pre className="bg-base-100 p-4 rounded-md text-text-secondary whitespace-pre-wrap font-mono text-sm">{transcribedText}</pre>
                                        <Button onClick={() => downloadFile(transcribedText, 'transcription.txt')} className="mt-2">Download Transcription</Button>
                                     </>
                                 )
                                }
                            </div>
                        )}
                    </div>
                );
        }
    };

    return (
        <Card>
            <div className="flex border-b border-base-300 mb-4">
                <button onClick={() => setActiveTool('tts')} className={`px-4 py-2 ${activeTool === 'tts' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Text-to-Speech</button>
                <button onClick={() => setActiveTool('transcription')} className={`px-4 py-2 ${activeTool === 'transcription' ? 'border-b-2 border-brand-accent text-text-primary' : 'text-text-secondary'}`}>Transcription</button>
            </div>
            {error && <p className="text-red-400 mb-4">{error}</p>}
            {renderTool()}
        </Card>
    );
};
