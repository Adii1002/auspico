'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface PageProps {
  params: Promise<{
    cafeId: string;
  }>;
}

interface AIResponse {
  type: string;
  content: any;
  loading: boolean;
  error?: string;
}

const AI_TOOLS = [
  {
    id: 'generate-menu',
    title: 'Generate Menu',
    description: 'Create a complete menu from a prompt',
    icon: '📋',
    placeholder: 'Create a menu for a modern Italian cafe with appetizers, pasta dishes, pizzas, and desserts. Include vegetarian options.',
    endpoint: '/api/owner/cafes/{cafeId}/ai/generate-menu',
  },
  {
    id: 'generate-offers',
    title: 'Generate Offers',
    description: 'Create promotional offers and combos',
    icon: '🎉',
    placeholder: 'Create 3 special offers for a weekend promotion targeting families and couples.',
    endpoint: '/api/owner/cafes/{cafeId}/ai/generate-offers',
  },
  {
    id: 'marketing-caption',
    title: 'Marketing Captions',
    description: 'Generate social media captions',
    icon: '📱',
    placeholder: 'Write 5 Instagram captions for our new summer drink menu. Make them fun and engaging with emojis.',
    endpoint: '/api/owner/cafes/{cafeId}/ai/marketing-caption',
  },
  {
    id: 'business-insights',
    title: 'Business Insights',
    description: 'Get AI-powered business suggestions',
    icon: '💡',
    placeholder: 'Based on our cafe serving Italian cuisine, suggest ways to increase customer engagement and repeat visits.',
    endpoint: '/api/owner/cafes/{cafeId}/ai/insights',
  },
];

export default function AIToolsPage({ params: paramsPromise }: PageProps) {
  const params = use(paramsPromise);
  const [selectedTool, setSelectedTool] = useState(AI_TOOLS[0]);
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<AIResponse | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setResponse({ type: selectedTool.id, content: null, loading: true });

    try {
      const endpoint = selectedTool.endpoint.replace('{cafeId}', params.cafeId);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (data.success) {
        setResponse({ type: selectedTool.id, content: data.data, loading: false });
      } else {
        setResponse({ type: selectedTool.id, content: null, loading: false, error: data.error });
      }
    } catch (error) {
      setResponse({ type: selectedTool.id, content: null, loading: false, error: 'Failed to generate. Please try again.' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/cafe/${params.cafeId}`} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                AI Tools
              </h1>
              <p className="text-gray-500 text-sm">Use AI to generate content for your cafe</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Tool Selection */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Select a Tool</h2>
            {AI_TOOLS.map((tool) => (
              <Card
                key={tool.id}
                hover
                className={`cursor-pointer transition-all ${
                  selectedTool.id === tool.id
                    ? 'ring-2 ring-purple-500 border-purple-500'
                    : ''
                }`}
                onClick={() => {
                  setSelectedTool(tool);
                  setPrompt('');
                  setResponse(null);
                }}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center text-2xl">
                    {tool.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{tool.title}</h3>
                    <p className="text-sm text-gray-500">{tool.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* AI Credits Info */}
            <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">AI Credits</span>
                  <Badge variant="premium" className="bg-white/20 text-white">Pro Plan</Badge>
                </div>
                <p className="text-3xl font-bold mb-1">47 / 50</p>
                <p className="text-sm text-purple-100">Credits reset monthly</p>
              </CardContent>
            </Card>
          </div>

          {/* Tool Interface */}
          <div className="lg:col-span-2 space-y-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{selectedTool.icon}</span>
                  {selectedTool.title}
                </CardTitle>
                <CardDescription>{selectedTool.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  label="Your Prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={selectedTool.placeholder}
                  rows={5}
                />
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {prompt.length} characters
                  </p>
                  <Button
                    onClick={handleGenerate}
                    disabled={!prompt.trim() || response?.loading}
                    isLoading={response?.loading}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Response */}
            {response && (
              <Card variant="bordered" className="animate-slideUp">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {response.loading ? (
                      <>
                        <div className="spinner w-5 h-5"></div>
                        Generating...
                      </>
                    ) : response.error ? (
                      <>
                        <span className="text-red-500">❌</span>
                        Error
                      </>
                    ) : (
                      <>
                        <span className="text-green-500">✅</span>
                        Generated Result
                      </>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {response.loading ? (
                    <div className="space-y-3">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: `${100 - i * 15}%` }} />
                      ))}
                    </div>
                  ) : response.error ? (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg">
                      {response.error}
                    </div>
                  ) : (
                    <div className="prose max-w-none">
                      {typeof response.content === 'string' ? (
                        <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                          {response.content}
                        </div>
                      ) : (
                        <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm">
                          {JSON.stringify(response.content, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tips */}
            <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                  <span>💡</span>
                  Tips for Better Results
                </h3>
                <ul className="text-sm text-amber-800 space-y-1">
                  <li>• Be specific about your cafe type and cuisine</li>
                  <li>• Mention your target audience (families, couples, students)</li>
                  <li>• Include any dietary preferences or restrictions</li>
                  <li>• Specify the tone you want (professional, casual, fun)</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
