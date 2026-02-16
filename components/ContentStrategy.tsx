
import React, { useState } from 'react';
import type { BusinessProfile, ViralVideoBlueprint } from '../types';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { generateVideoIdeas } from '../services/geminiService';

interface ContentStrategyProps {
  profile: BusinessProfile;
}

const formatBlueprintsForDownload = (blueprints: ViralVideoBlueprint[], topic: string, profile: BusinessProfile): string => {
    let markdown = `# Viral Video Blueprints for "${topic}"\n\n`;
    markdown += `**Business:** ${profile.name}\n`;
    markdown += `**Date:** ${new Date().toLocaleDateString()}\n\n`;
    markdown += '---\n\n';

    blueprints.forEach((blueprint, index) => {
        markdown += `## 💡 Idea ${index + 1}: ${blueprint.title}\n\n`;

        markdown += `### Concept\n`;
        markdown += `- **Relatable:** ${blueprint.concept.relatable}\n`;
        markdown += `- **Relevant:** ${blueprint.concept.relevant}\n`;
        markdown += `- **Shareable:** ${blueprint.concept.shareable}\n\n`;

        markdown += `### 🎣 Hook (First 3 Seconds)\n`;
        markdown += `- **Visual:** ${blueprint.hook.visualHook}\n`;
        markdown += `- **Verbal:** "${blueprint.hook.verbalHook}"\n`;
        markdown += `- **On-Screen Text:** "${blueprint.hook.textHook}"\n\n`;

        markdown += `### 📜 Script\n`;
        blueprint.script.forEach(scene => {
            markdown += `**Scene ${scene.scene}:**\n`;
            markdown += `  - **Visual:** ${scene.visual}\n`;
            markdown += `  - **Dialogue:** "${scene.dialogue}"\n\n`;
        });

        markdown += `### 🎬 Outro\n`;
        markdown += `- **High-Note Cut:** ${blueprint.outro.highNoteCut}\n`;
        markdown += `- **Call to Action:** ${blueprint.outro.callToAction}\n\n`;
        
        markdown += `### 🚀 Posting Details\n`;
        markdown += `- **Caption:** ${blueprint.posting.caption}\n`;
        markdown += `- **Hashtags:** ${blueprint.posting.hashtags.join(' ')}\n`;
        markdown += `- **Audio Suggestion:** ${blueprint.posting.audioSuggestion}\n\n`;

        markdown += '---\n\n';
    });

    return markdown;
};

const downloadFile = (content: string, fileName: string, mimeType: string = 'text/markdown') => {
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

const Section: React.FC<{title: string, children: React.ReactNode, icon?: string}> = ({title, children, icon}) => (
    <div className="py-4 border-t border-base-300 first:border-t-0 first:pt-0 last:pb-0">
        <h4 className="text-lg font-semibold text-brand-accent mb-2 flex items-center">
            {icon && <span className="mr-2 text-xl">{icon}</span>}
            {title}
        </h4>
        <div className="text-text-secondary space-y-2 pl-2 border-l-2 border-base-300">{children}</div>
    </div>
);

const BlueprintCard: React.FC<{ blueprint: ViralVideoBlueprint; index: number }> = ({ blueprint, index }) => {
    return (
        <Card>
            <h3 className="text-xl font-bold text-text-primary mb-4 bg-base-300/50 p-3 rounded-md">
                Idea {index + 1}: {blueprint.title}
            </h3>

            <Section title="Concept" icon="💡">
                <p><strong className="text-text-primary">Relatable:</strong> {blueprint.concept.relatable}</p>
                <p><strong className="text-text-primary">Relevant:</strong> {blueprint.concept.relevant}</p>
                <p><strong className="text-text-primary">Shareable:</strong> {blueprint.concept.shareable}</p>
            </Section>

            <Section title="Hook (First 3 Seconds)" icon="🎣">
                <p><strong className="text-text-primary">👁️ Visual:</strong> {blueprint.hook.visualHook}</p>
                <p><strong className="text-text-primary">🗣️ Verbal:</strong> "{blueprint.hook.verbalHook}"</p>
                <p><strong className="text-text-primary">✍️ On-Screen Text:</strong> "{blueprint.hook.textHook}"</p>
            </Section>

            <Section title="Script" icon="📜">
                <div className="space-y-3">
                    {blueprint.script.map((scene) => (
                        <div key={scene.scene} className="p-3 bg-base-100 rounded-md">
                            <p className="font-semibold text-text-primary">Scene {scene.scene}</p>
                            <p><strong className="text-brand-accent/80">Visual:</strong> {scene.visual}</p>
                            <p><strong className="text-brand-accent/80">Dialogue:</strong> "{scene.dialogue}"</p>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Outro" icon="🎬">
                 <p><strong className="text-text-primary">High-Note Cut:</strong> {blueprint.outro.highNoteCut}</p>
                 <p><strong className="text-text-primary">Call to Action:</strong> {blueprint.outro.callToAction}</p>
            </Section>

            <Section title="Posting Details" icon="🚀">
                <p><strong className="text-text-primary">Caption:</strong> {blueprint.posting.caption}</p>
                <p><strong className="text-text-primary">Hashtags:</strong> {blueprint.posting.hashtags.join(' ')}</p>
                <p><strong className="text-text-primary">Audio Suggestion:</strong> {blueprint.posting.audioSuggestion}</p>
            </Section>
        </Card>
    );
};

export const ContentStrategy: React.FC<ContentStrategyProps> = ({ profile }) => {
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState<ViralVideoBlueprint[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic) {
      setError('Please enter a topic.');
      return;
    }
    setIsLoading(true);
    setError('');
    setIdeas(null);
    try {
      const result = await generateVideoIdeas(profile, topic);
      setIdeas(result);
    } catch (e: any) {
      setError(e.message || 'Failed to generate ideas. Please check your API key and try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!ideas || ideas.length === 0) return;
    const formattedContent = formatBlueprintsForDownload(ideas, topic, profile);
    const safeTopic = topic.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    downloadFile(formattedContent, `viral-video-blueprints-${safeTopic}.md`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Viral Video Blueprint Generator</h2>
        <p className="text-text-secondary mb-6">Based on the 'Viral Video Checklist', this tool generates comprehensive video blueprints engineered to go viral and boost your local visibility.</p>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Video Topic</label>
            <Input 
              value={topic} 
              onChange={(e) => setTopic(e.target.value)} 
              placeholder="e.g., 'Emergency Leak Repair' or 'Summer AC Tune-up'"
            />
          </div>
          <Button onClick={handleGenerate} isLoading={isLoading}>
            Generate Blueprints
          </Button>
        </div>
      </Card>
      
      {error && <p className="text-red-400 bg-red-900/20 p-3 rounded-md">{error}</p>}
      
      {isLoading && <p className="text-center text-text-secondary text-lg animate-pulse">🤖 AI is crafting your viral blueprints... this may take a moment.</p>}
      
      {ideas && ideas.length > 0 && (
        <div className="space-y-6">
          <Card className="!p-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-text-primary">Your Generated Blueprints</h3>
              <Button onClick={handleDownload}>
                Download All (.md)
              </Button>
            </div>
          </Card>
           {ideas.map((blueprint, index) => (
            <BlueprintCard key={index} blueprint={blueprint} index={index} />
          ))}
        </div>
      )}
    </div>
  );
};