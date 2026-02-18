import React, { useState, useEffect, useRef } from 'react';
import * as Diff from 'diff';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

const App = () => {
    const [viewMode, setViewMode] = useState<'icon' | 'modal'>('modal');
    const [activeTab, setActiveTab] = useState<'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert'>('improve');
    const [showSettings, setShowSettings] = useState(false);
    const [showConverterConfig, setShowConverterConfig] = useState(false);
    const [targetLang, setTargetLang] = useState('Inglês');

    const [originalText, setOriginalText] = useState('');
    const [improvedText, setImprovedText] = useState('');
    const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const apiKeyRef = useRef(apiKey);

    const metricsRef = useRef({
        apiStart: 0,
        apiEnd: 0,
        renderEnd: 0
    });

    const LANGUAGES = [
        "Inglês", "Espanhol", "Francês", "Italiano", "Alemão",
        "Chinês", "Japonês", "Russo", "Coreano", "Holandês", "Polonês", "Português (Portugal)", "Sueco", "Turco"
    ].sort((a, b) => {
        const top = ["Inglês", "Espanhol", "Francês", "Italiano", "Alemão"];
        const aTop = top.indexOf(a);
        const bTop = top.indexOf(b);
        if (aTop !== -1 && bTop !== -1) return aTop - bTop;
        if (aTop !== -1) return -1;
        if (bTop !== -1) return 1;
        return a.localeCompare(b);
    });



    const handleImprove = async (text: string, key: string, action: 'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert', lang: string = '') => {
        if (!key) return;
        setLoading(true);
        setError('');
        setImprovedText('');

        metricsRef.current.apiStart = performance.now();

        try {
            const result = await window.electronAPI.improveText(text, key, action, lang);
            metricsRef.current.apiEnd = performance.now();
            setImprovedText(result);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to process text');
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tabId: 'improve' | 'rephrase' | 'translate' | 'shorten' | 'convert') => {
        setActiveTab(tabId);

        if (tabId === 'convert') {
            setShowConverterConfig(true);
            return;
        }

        if (originalText && apiKey) {
            setLoading(true);
            handleImprove(originalText, apiKey, tabId);
        }
    };




    useEffect(() => {
        apiKeyRef.current = apiKey;
        if (apiKey) localStorage.setItem('gemini_api_key', apiKey);
    }, [apiKey]);

    useEffect(() => {
        if (improvedText) {
            metricsRef.current.renderEnd = performance.now();
        }
    }, [improvedText]);

    useEffect(() => {
        if (!apiKey) {
            setShowSettings(true);
            window.electronAPI.resizeWindow(600, 375);
        }
    }, []);

    useEffect(() => {
        setViewMode('modal');

        const removeListener = window.electronAPI.onTextReceived((text) => {
            setOriginalText(text);
            setImprovedText('');
            setError('');

            if (!text || text.trim() === '') {
                setLoading(false);
                setError('Nenhum texto selecionado');
                return;
            }

            setLoading(true);

            setViewMode('modal');
            window.electronAPI.resizeWindow(600, 375);

            const currentKey = apiKeyRef.current;
            if (currentKey && text) {
                handleImprove(text, currentKey, 'improve');
            } else if (!currentKey) {
                setError('Missing API Key');
                setLoading(false);
            }
        });

        return () => removeListener();
    }, []);



    const handleClose = () => {
        setViewMode('icon');
        window.electronAPI.closeWindow();
    };

    useEffect(() => {
        if (improvedText && !loading) {
            const { apiStart, apiEnd, renderEnd } = metricsRef.current;
            if (apiStart > 0 && apiEnd > 0 && renderEnd > 0) {
                const totalTime = ((renderEnd - apiStart) / 1000).toFixed(3);
                const renderTime = ((renderEnd - apiEnd) / 1000).toFixed(3);

                window.electronAPI.logMessage(`[Frontend] Time to Appear: ${totalTime} s (Render: ${renderTime} s)`);
            }
        }
    }, [improvedText, loading]);

    const handleAccept = () => {
        window.electronAPI.replaceText(improvedText || originalText);
        setOriginalText('');
        setImprovedText('');
        setActiveTab('improve');
    };

    const diff = Diff.diffWords(originalText, improvedText);

    if (viewMode === 'icon') return null;

    return (
        <div className="flex h-full w-full bg-transparent font-sans antialiased text-gray-900 box-border">

            <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col relative w-full h-full">

                <div className="absolute top-0 left-0 right-0 h-6 draggable z-50 cursor-move" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} />

                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white z-40">
                        <div className="w-8 h-8 border-4 border-[#748873] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}

                {(error || !apiKey) && (
                    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white p-8 text-center animate-fadeIn">
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                            <button
                                onClick={() => window.electronAPI.minimizeWindow()}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                                title="Fechar"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                        </div>

                        <div className="w-12 h-12 rounded-full bg-red-100 text-red-500 mb-4 flex items-center justify-center">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <p className="text-red-500 font-medium mb-2">{error || 'Chave API Necessária'}</p>
                        {!apiKey && (
                            <div className="w-full max-w-xs">
                                <input
                                    placeholder="Cole sua Chave API Gemini aqui"
                                    type="password"
                                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-teal-500 transition-shadow"
                                    value={apiKey}
                                    onChange={e => setApiKey(e.target.value)}
                                />
                                <p className="text-xs text-gray-400 mt-2">
                                    Obtenha em <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#748873] hover:underline">Google AI Studio</a>
                                </p>
                            </div>
                        )}
                        {error && (
                            <button onClick={() => { setError(''); setLoading(false); }} className="text-gray-400 hover:text-gray-600 text-sm mt-4 underline">
                                Dismiss
                            </button>
                        )}
                    </div>
                )}

                {!loading && !error && (
                    <div className="flex flex-col h-full">
                        <div className="pl-9 pr-2 pt-3 pb-2 shrink-0 bg-white select-none z-10 relative shadow-sm">
                            <h2 className="text-[#748873] font-bold text-sm">
                                {activeTab === 'improve' ? 'Melhorar Texto' :
                                    activeTab === 'rephrase' ? 'Reformular Texto' :
                                        activeTab === 'shorten' ? 'Encurtar Texto' :
                                            activeTab === 'translate' ? 'Traduzir Texto' :
                                                activeTab === 'convert' ? 'Converter Texto' : 'Texto'}
                            </h2>
                        </div>

                        <div className="flex-1 pl-5 pr-2 pb-10 relative flex min-h-0 pt-0">
                            <div className="absolute left-0 top-0 bottom-6 w-1 bg-[#748873] rounded-r-full"></div>

                            <div className="flex-1 pl-4 flex flex-col overflow-y-auto select-text pb-2">

                                <div className="text-base leading-relaxed text-gray-900 mb-4">
                                    {improvedText ? (
                                        <span>
                                            {diff.map((part, index) => {
                                                if (part.removed) {
                                                    return (
                                                        <span key={index} className="line-through text-gray-400 decoration-gray-400 decoration-1 mx-0.5 opacity-60">
                                                            {part.value}
                                                        </span>
                                                    );
                                                }
                                                if (part.added) {
                                                    return (
                                                        <span key={index} className="text-teal-800 bg-teal-50 border-b-2 border-teal-400 font-medium px-0.5 rounded-sm">
                                                            {part.value}
                                                        </span>
                                                    );
                                                }
                                                return <span key={index}>{part.value}</span>;
                                            })}
                                        </span>
                                    ) : (
                                        <span className="text-gray-400 italic">Nenhum texto selecionado...</span>
                                    )}
                                </div>

                            </div>

                        </div>

                        <div className="absolute bottom-10 left-0 right-0 px-6 pb-3 pt-4 flex items-center pointer-events-none z-20 bg-gradient-to-t from-white via-white/80 to-transparent">
                            {activeTab !== 'translate' && (
                                <button
                                    onClick={handleAccept}
                                    className="pointer-events-auto bg-white border border-gray-300 hover:border-[#748873] hover:text-[#748873] text-gray-700 px-4 py-1.5 rounded-full text-sm font-semibold shadow-md transition-all flex items-center gap-1 active:scale-95"
                                >
                                    Aceitar
                                </button>
                            )}

                            <div className="ml-auto flex items-center gap-3 text-gray-400 pointer-events-auto">
                                <button
                                    className="hover:text-gray-600 bg-white/90 p-1.5 rounded-md shadow-sm border border-gray-100 transition-colors"
                                    title="Copiar"
                                    onClick={() => {
                                        if (improvedText) window.electronAPI.copyToClipboard(improvedText);
                                    }}
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="h-10 px-6 border-t border-gray-100 flex items-center gap-6 no-drag bg-gray-50/50 overflow-x-auto no-scrollbar">
                            {[
                                { id: 'improve', label: 'Melhorar' },
                                { id: 'rephrase', label: 'Reformular' },
                                { id: 'shorten', label: 'Encurtar' },
                                { id: 'translate', label: 'Traduzir' },
                                { id: 'convert', label: 'Converter' }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabChange(tab.id as any)}
                                    className={cn(
                                        "text-sm font-medium transition-colors hover:text-gray-800 relative h-full flex items-center whitespace-nowrap",
                                        activeTab === tab.id ? "text-gray-900 border-b-2 border-[#748873]" : "text-gray-500"
                                    )}
                                >
                                    {tab.label}
                                </button>
                            ))}

                            <div className="ml-auto flex items-center gap-3 pl-4">
                                <button
                                    onClick={() => setShowSettings(true)}
                                    className="text-gray-400 hover:text-gray-600 transition-transform hover:scale-110"
                                    title="Configurações"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.50 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </button>

                                <button
                                    onClick={() => window.electronAPI.minimizeWindow()}
                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                    title="Fechar"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {showConverterConfig && activeTab === 'convert' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 no-drag">
                        <div className="bg-white rounded-xl p-6 w-80 shadow-2xl border border-gray-200 relative animate-fadeIn">
                            <button
                                onClick={() => {
                                    setShowConverterConfig(false);
                                }}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Converter para</h2>

                            <label className="block text-sm text-gray-600 mb-2 font-medium">
                                Selecione o idioma
                            </label>

                            <select
                                value={targetLang}
                                onChange={(e) => setTargetLang(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 text-gray-800 rounded-lg border border-gray-300 focus:border-[#748873] focus:outline-none focus:ring-2 focus:ring-teal-200 transition mb-6 appearance-none"
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => {
                                        setShowConverterConfig(false);
                                        handleImprove(originalText, apiKey, 'convert', targetLang);
                                    }}
                                    className="w-full px-4 py-2 bg-[#748873] text-white rounded-lg hover:bg-[#5a6b59] transition font-medium"
                                >
                                    Converter
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {showSettings && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50 no-drag">
                        <div className="bg-white rounded-xl p-6 w-80 shadow-2xl border border-gray-200 relative">
                            <button
                                onClick={() => setShowSettings(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Configurações</h2>

                            <label className="block text-sm text-gray-600 mb-2 font-medium">
                                Chave de API do Gemini
                            </label>
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="Cole sua chave de API aqui"
                                className="w-full px-3 py-2 bg-gray-50 text-gray-800 rounded-lg border border-gray-300 focus:border-[#748873] focus:outline-none focus:ring-2 focus:ring-teal-200 transition mb-4"
                            />

                            <p className="text-xs text-gray-500 mb-4">
                                Obtenha sua chave em{" "}
                                <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#748873] hover:underline">
                                    Google AI Studio
                                </a>
                            </p>

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => {
                                        localStorage.setItem("gemini_api_key", apiKey);
                                        setError('');
                                        setShowSettings(false);
                                    }}
                                    className="w-full px-4 py-2 bg-[#748873] text-white rounded-lg hover:bg-[#5a6b59] transition font-medium"
                                >
                                    Salvar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>


        </div>
    );
};
export default App;
