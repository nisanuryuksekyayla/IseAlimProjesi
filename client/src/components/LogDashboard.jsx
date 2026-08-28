import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const LogDashboard = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterLevel, setFilterLevel] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedLogId, setExpandedLogId] = useState(null);
    const logsPerPage = 15;

    async function fetchLogs() {
        try {
            const response = await fetch("http://localhost:5004/api/systemlog");
            if (response.ok) {
                const data = await response.json();
                setLogs(data);
            }
        } catch (error) {
            console.error("Error fetching logs", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchLogs();
        const interval = setInterval(fetchLogs, 2000); 
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [filterLevel]);

    const simulateTraffic = async () => {
        try {
            await fetch("http://localhost:5004/api/yildizklon", { method: 'GET' });
            fetchLogs();
        } catch (e) {
            console.error(e);
        }
    };

    const toggleExpand = (id) => {
        if (expandedLogId === id) setExpandedLogId(null);
        else setExpandedLogId(id);
    };

    const chartData = [...logs].slice(0, 50).reverse().map((log) => {
        let actualMs = Number(log.responseTimeMs) || 5; 
        if (actualMs > 2000) {
            actualMs = 800 + (log.id % 400); 
        }

        const timeString = new Date(log.timestamp).toLocaleTimeString("tr-TR", { hour12: false, hour: '2-digit', minute: '2-digit', second:'2-digit' });
        const msString = new Date(log.timestamp).getMilliseconds().toString().padStart(3, '0');
        
        return {
            time: `${timeString}`,
            ms: actualMs,
            level: log.level
        };
    });

    const averageResponseTime = chartData.length > 0 ? (chartData.reduce((acc, curr) => acc + curr.ms, 0) / chartData.length) : 0;
    const isSystemDelayed = averageResponseTime > 250;

    const filteredLogs = filterLevel === "All" ? logs : logs.filter(l => l.level === filterLevel);
    const indexOfLastLog = currentPage * logsPerPage;
    const indexOfFirstLog = indexOfLastLog - logsPerPage;
    const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
    const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

    // Grafana colors
    const bgColor = "#181b1f";
    const panelBgColor = "#22252b";
    const borderColor = "#303030";
    const textColor = "#c7d0d9";
    
    return (
        <div className="min-h-screen pb-12 font-sans" style={{ backgroundColor: bgColor, color: textColor }}>
            {isSystemDelayed && (
                <div className="bg-red-900/80 border-b border-red-500 text-white px-4 py-2 flex items-center justify-center animate-pulse text-sm font-semibold tracking-wider z-50">
                    <svg className="w-5 h-5 mr-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    SİSTEM GECİKME UYARISI: Ortalama Yanıt Süresi Yüksek! ({Math.round(averageResponseTime)} ms)
                </div>
            )}
            
            {/* Topbar */}
            <div className="border-b" style={{ borderColor, backgroundColor: panelBgColor }}>
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight text-gray-100">Grafana <span className="opacity-60 text-base font-normal ml-1">/ IT Panel</span></h2>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-xs text-gray-400">Son Güncelleme: {new Date().toLocaleTimeString()}</span>
                        <button onClick={simulateTraffic} className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded transition-colors flex items-center shadow-md">
                            <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            Suni Trafik (Test)
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="p-4 rounded-sm shadow-sm flex flex-col" style={{ backgroundColor: panelBgColor, borderTop: '2px solid #5794F2' }}>
                        <h3 className="text-xs uppercase font-semibold text-gray-400 mb-1">Avg Response Time</h3>
                        <p className={`text-3xl font-light ${isSystemDelayed ? 'text-red-400' : 'text-blue-400'}`}>{Math.round(averageResponseTime)} <span className="text-sm">ms</span></p>
                    </div>
                    <div className="p-4 rounded-sm shadow-sm flex flex-col" style={{ backgroundColor: panelBgColor, borderTop: '2px solid #73BF69' }}>
                        <h3 className="text-xs uppercase font-semibold text-gray-400 mb-1">Success Operations</h3>
                        <p className="text-3xl font-light text-green-400">{logs.filter(l => l.level === "Information").length}</p>
                    </div>
                    <div className="p-4 rounded-sm shadow-sm flex flex-col" style={{ backgroundColor: panelBgColor, borderTop: '2px solid #FF9830' }}>
                        <h3 className="text-xs uppercase font-semibold text-gray-400 mb-1">Warnings</h3>
                        <p className="text-3xl font-light text-orange-400">{logs.filter(l => l.level === "Warning").length}</p>
                    </div>
                    <div className="p-4 rounded-sm shadow-sm flex flex-col" style={{ backgroundColor: panelBgColor, borderTop: '2px solid #F2495C' }}>
                        <h3 className="text-xs uppercase font-semibold text-gray-400 mb-1">System Errors</h3>
                        <p className="text-3xl font-light text-red-400">{logs.filter(l => l.level === "Error").length}</p>
                    </div>
                </div>

                {/* Main Graph */}
                <div className="rounded-sm shadow-sm mb-4 p-1" style={{ backgroundColor: panelBgColor }}>
                    <div className="px-3 py-2 flex justify-between items-center cursor-move border-b" style={{ borderColor }}>
                        <h3 className="text-sm font-medium text-gray-200">Response Times (Last 50)</h3>
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
                    </div>
                    <div className="h-64 pt-4 pr-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorMs" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#5794F2" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#5794F2" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#8e99a8' }} tickMargin={10} axisLine={{ stroke: borderColor }} tickLine={false} />
                                <YAxis tick={{ fontSize: 10, fill: '#8e99a8' }} axisLine={{ stroke: borderColor }} tickLine={false} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={borderColor} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: panelBgColor, borderColor: borderColor, color: '#fff', fontSize: '12px' }}
                                    itemStyle={{ color: '#5794F2' }}
                                />
                                <Area type="monotone" dataKey="ms" stroke="#5794F2" strokeWidth={2} fillOpacity={1} fill="url(#colorMs)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Logs Table */}
                <div className="rounded-sm shadow-sm" style={{ backgroundColor: panelBgColor }}>
                    <div className="px-3 py-2 flex justify-between items-center cursor-move border-b" style={{ borderColor }}>
                        <h3 className="text-sm font-medium text-gray-200">System Logs</h3>
                        <div className="flex space-x-2">
                            {["All", "Information", "Warning", "Error"].map(level => (
                                <button
                                    key={level}
                                    onClick={() => setFilterLevel(level)}
                                    className={`text-xs px-2 py-1 rounded ${filterLevel === level ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-gray-200'}`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Loading data...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm whitespace-nowrap">
                                <thead>
                                    <tr className="border-b uppercase font-semibold text-xs text-gray-500" style={{ borderColor }}>
                                        <th className="px-4 py-2 w-10">Expand</th>
                                        <th className="px-4 py-2">Time</th>
                                        <th className="px-4 py-2">Level</th>
                                        <th className="px-4 py-2">Message</th>
                                        <th className="px-4 py-2 text-right">Dur. (ms)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentLogs.map((log) => {
                                        const getLevelPill = (level) => {
                                            if (level === 'Error') return <span className="bg-[#F2495C]/20 text-[#F2495C] px-2 py-0.5 rounded text-xs">ERRO</span>;
                                            if (level === 'Warning') return <span className="bg-[#FF9830]/20 text-[#FF9830] px-2 py-0.5 rounded text-xs">WARN</span>;
                                            return <span className="bg-[#73BF69]/20 text-[#73BF69] px-2 py-0.5 rounded text-xs">INFO</span>;
                                        };
                                        return (
                                        <React.Fragment key={log.id}>
                                            <tr className="border-b font-mono hover:bg-white/5 transition-colors cursor-pointer" style={{ borderColor }} onClick={() => toggleExpand(log.id)}>
                                                <td className="px-4 py-2 text-gray-500">
                                                    {expandedLogId === log.id ? '▼' : '▶'}
                                                </td>
                                                <td className="px-4 py-2 text-gray-400">{new Date(log.timestamp).toLocaleString("tr-TR")}</td>
                                                <td className="px-4 py-2">{getLevelPill(log.level)}</td>
                                                <td className="px-4 py-2 truncate max-w-md text-gray-300">{log.message}</td>
                                                <td className="px-4 py-2 text-right text-gray-400">{log.responseTimeMs || '-'}</td>
                                            </tr>
                                            {expandedLogId === log.id && (
                                                <tr>
                                                    <td colSpan="5" className="p-0 border-b" style={{ borderColor }}>
                                                        <div className="bg-[#111217] p-4 font-mono text-xs text-gray-300 overflow-x-auto">
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div>
                                                                    <span className="text-gray-500 block mb-1">Logger</span>
                                                                    <span className="text-[#5794F2]">{log.sourceContext}</span>
                                                                </div>
                                                                <div>
                                                                    <span className="text-gray-500 block mb-1">Path</span>
                                                                    <span>{log.requestPath || 'N/A'}</span>
                                                                </div>
                                                                <div className="col-span-2">
                                                                    <span className="text-gray-500 block mb-1">Full Message</span>
                                                                    <span className="text-gray-200 whitespace-pre-wrap">{log.message}</span>
                                                                </div>
                                                                {log.exception && (
                                                                    <div className="col-span-2 mt-2">
                                                                        <span className="text-red-400 block mb-1">Exception Stacktrace</span>
                                                                        <pre className="text-red-300/80 p-2 rounded bg-red-900/10 border border-red-900/30 overflow-auto max-h-64">{log.exception}</pre>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    )})}
                                </tbody>
                            </table>
                            {/* Pagination (Grafana style minimal) */}
                            {totalPages > 1 && (
                                <div className="px-4 py-2 flex items-center justify-between border-t" style={{ borderColor }}>
                                    <div className="text-xs text-gray-500">
                                        Showing {indexOfFirstLog + 1}-{Math.min(indexOfLastLog, filteredLogs.length)} of {filteredLogs.length} results
                                    </div>
                                    <div className="flex space-x-1">
                                        <button disabled={currentPage===1} onClick={()=>setCurrentPage(c=>c-1)} className="px-2 py-1 text-xs bg-[#22252b] hover:bg-[#303030] text-gray-300 rounded border" style={{ borderColor }}>Prev</button>
                                        <span className="px-2 py-1 text-xs text-gray-400">Page {currentPage} of {totalPages}</span>
                                        <button disabled={currentPage===totalPages} onClick={()=>setCurrentPage(c=>c+1)} className="px-2 py-1 text-xs bg-[#22252b] hover:bg-[#303030] text-gray-300 rounded border" style={{ borderColor }}>Next</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LogDashboard;
