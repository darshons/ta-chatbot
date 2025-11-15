'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ConversationEntry {
  id: number;
  conversation_id: string;
  student_message: string;
  ai_response: string;
  timestamp: number;
  created_at: string;
}

export default function AdminPage() {
  const [conversations, setConversations] = useState<ConversationEntry[]>([]);
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const fetchConversations = async (pw: string) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/conversations', {
        headers: {
          Authorization: `Bearer ${pw}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Invalid password');
          setIsAuthenticated(false);
        } else {
          setError('Failed to fetch conversations');
        }
        return;
      }

      const data = await response.json();
      setConversations(data.conversations);
      setIsAuthenticated(true);
    } catch (err) {
      setError('Failed to fetch conversations');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchConversations(password);
  };

  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  const exportAllConversations = () => {
    const json = JSON.stringify(conversations, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all-conversations-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Group conversations by conversation_id
  const groupedConversations = conversations.reduce((acc, conv) => {
    if (!acc[conv.conversation_id]) {
      acc[conv.conversation_id] = [];
    }
    acc[conv.conversation_id].push(conv);
    return acc;
  }, {} as Record<string, ConversationEntry[]>);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
          <h1 className="mb-6 text-2xl font-bold text-gray-900">Admin Access</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter admin password"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400"
            >
              {isLoading ? 'Loading...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">
                Total conversations: {Object.keys(groupedConversations).length} | Total messages:{' '}
                {conversations.length}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportAllConversations}
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Export All
              </button>
              <button
                onClick={() => {
                  setIsAuthenticated(false);
                  setPassword('');
                }}
                className="rounded-md bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {Object.keys(groupedConversations).length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow">
            <p className="text-gray-600">No conversations yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedConversations).map(([conversationId, entries]) => (
              <div key={conversationId} className="rounded-lg bg-white shadow">
                <div className="border-b border-gray-200 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        Conversation ID: {conversationId}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {entries.length} message{entries.length !== 1 ? 's' : ''} •{' '}
                        {new Date(entries[0].created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4">
                  <div className="space-y-4">
                    {entries.map((entry) => (
                      <div key={entry.id} className="border-l-4 border-gray-200 pl-4">
                        <div className="mb-2">
                          <span className="inline-block rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                            Student
                          </span>
                          <p className="mt-2 text-gray-900">{entry.student_message}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="inline-block rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                              Assistant
                            </span>
                            <button
                              onClick={() => toggleExpanded(entry.id)}
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              {expandedIds.has(entry.id) ? 'Show less' : 'Show more'}
                            </button>
                          </div>
                          {expandedIds.has(entry.id) ? (
                            <div className="prose prose-sm mt-2 max-w-none">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {entry.ai_response}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <p className="mt-2 truncate text-gray-700">{entry.ai_response}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
