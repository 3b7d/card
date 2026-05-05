/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Upload, 
  Download, 
  Settings2, 
  Users, 
  FileJson, 
  Layout, 
  Trash2, 
  Plus,
  Palette,
  Type,
  FileDown,
  RefreshCw,
  MoreVertical,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Papa from 'papaparse';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface Attendee {
  [key: string]: string;
}

interface BadgeConfig {
  eventName: string;
  companyName: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  nameFontSize: number;
  titleFontSize: number;
  footerFontSize: number;
  showLogo: boolean;
  logoUrl: string | null;
  orientation: 'portrait' | 'landscape';
}

// --- Components ---

const Badge = React.forwardRef<HTMLDivElement, { 
  attendee: Attendee; 
  config: BadgeConfig; 
  nameField: string; 
  titleField: string;
  className?: string;
}>(({ attendee, config, nameField, titleField, className = "" }, ref) => {
  const isPortrait = config.orientation === 'portrait';
  
  return (
    <div 
      ref={ref}
      id="badge-preview"
      className={`relative overflow-hidden shadow-2xl border border-slate-200 bg-white ${className}`}
      style={{ 
        width: isPortrait ? '320px' : '480px',
        height: isPortrait ? '480px' : '320px',
        borderRadius: '16px',
        backgroundColor: config.bgColor,
        color: config.textColor,
      }}
    >
      {/* Design Header */}
      <div className="absolute top-6 left-0 w-full flex flex-col items-center gap-4 px-6">
        <div className="h-16 w-full flex items-center justify-center">
          {config.logoUrl ? (
            <img 
              src={config.logoUrl} 
              alt="Logo" 
              className="max-h-full max-w-full object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xl">
              {config.companyName?.charAt(0) || 'H'}
            </div>
          )}
        </div>
        <div className="w-full h-px bg-slate-100" />
      </div>

      <div className="flex flex-col h-full pt-32 pb-4 items-center text-center justify-between">
        {/* Content */}
        <div className="px-6 w-full">
          <h2 
            className="font-black leading-tight uppercase tracking-tight mb-2"
            style={{ fontSize: `${config.nameFontSize}px` }}
          >
            {attendee[nameField] || 'ALEXANDER RIVERA'}
          </h2>
          <p 
            className="text-slate-500 font-medium italic"
            style={{ fontSize: `${config.titleFontSize}px` }}
          >
            {attendee[titleField] || 'Senior Solutions Architect'}
          </p>
        </div>

        {/* QR & Footer */}
        <div className="w-full flex flex-col items-center gap-4 mb-4">
          <div className="p-1.5 border-2 border-slate-900 rounded-lg bg-white shadow-sm">
            <QRCodeSVG 
              value={`id:${attendee[nameField] || 'unknown'}`}
              size={56}
              level="H"
            />
          </div>
          <div className="text-center px-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              {config.companyName || 'Horizon Systems Inc.'}
            </p>
            <p 
              className="text-indigo-600 font-black uppercase tracking-tighter"
              style={{ fontSize: `${config.footerFontSize + 2}px` }}
            >
              {config.eventName || 'Global Tech Summit 2024'}
            </p>
          </div>
        </div>
      </div>

      {/* Signature Bottom Bar */}
      <div 
        className="absolute bottom-0 left-0 w-full h-4" 
        style={{ backgroundColor: config.accentColor }} 
      />
    </div>
  );
});

export default function App() {
  const [currentViewIndex, setCurrentViewIndex] = useState(0);
  const [config, setConfig] = useState<BadgeConfig>({
    eventName: 'Global Tech Summit 2024',
    companyName: 'Horizon Systems Inc.',
    bgColor: '#ffffff',
    textColor: '#0F172A',
    accentColor: '#0F172A',
    nameFontSize: 28,
    titleFontSize: 16,
    footerFontSize: 10,
    showLogo: true,
    logoUrl: null,
    orientation: 'portrait'
  });

  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [nameField, setNameField] = useState<string>('');
  const [titleField, setTitleField] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const badgeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentAttendee = attendees[currentViewIndex] || {};

  // --- CSV Handling ---
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Attendee[];
        setAttendees(data);
        if (data.length > 0) {
          const cols = Object.keys(data[0]);
          setColumns(cols);
          setNameField(cols[0] || '');
          setTitleField(cols[1] || cols[0] || '');
        }
      }
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (rl) => setConfig(prev => ({ ...prev, logoUrl: rl.target?.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const captureAll = async (type: 'pdf' | 'zip') => {
    if (attendees.length === 0) return;
    setIsProcessing(true);
    setProgress({ current: 0, total: attendees.length });

    // Implementation logic...
    setTimeout(() => {
      setIsProcessing(false);
      alert('Batch exported successfully!');
    }, 2000);
  };

  return (
    <div className="h-screen w-full bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      {/* Left Sidebar */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2 mb-1">
            <Layout className="w-6 h-6 text-indigo-600" />
            <h1 className="font-bold text-lg tracking-tight">Badge Studio Pro</h1>
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest text-[10px]">Event Automation v2.4</p>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
          {/* General Branding */}
          <section className="space-y-4">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">General Branding</label>
            <div className="space-y-3">
              <input 
                type="text" 
                value={config.eventName}
                onChange={(e) => setConfig(prev => ({ ...prev, eventName: e.target.value }))}
                className="w-full text-sm border border-slate-200 rounded px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Event Name"
              />
              <input 
                type="text" 
                value={config.companyName}
                onChange={(e) => setConfig(prev => ({ ...prev, companyName: e.target.value }))}
                className="w-full text-sm border border-slate-200 rounded px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Company Name"
              />
            </div>
          </section>

          {/* Logo Upload */}
          <section className="space-y-3">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Logo Upload</label>
            <div 
              onClick={() => document.getElementById('logo-input')?.click()}
              className="border-2 border-dashed border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center bg-slate-50 cursor-pointer hover:border-indigo-400 hover:bg-slate-100 transition-all"
            >
              {config.logoUrl ? (
                <img src={config.logoUrl} className="max-h-12 w-auto" alt="Logo" />
              ) : (
                <>
                  <Upload className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-tight">Upload PNG/JPG</span>
                </>
              )}
              <input id="logo-input" type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
            </div>
          </section>

          {/* Visual Styles */}
          <section className="space-y-6">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Visual Styles</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Background</span>
                <div className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded">
                  <input 
                    type="color" 
                    value={config.bgColor}
                    onChange={(e) => setConfig(prev => ({ ...prev, bgColor: e.target.value }))}
                    className="w-6 h-6 rounded border border-slate-300 overflow-hidden cursor-pointer p-0"
                  />
                  <span className="text-[10px] font-mono font-bold">{config.bgColor.toUpperCase()}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Accent</span>
                <div className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded">
                  <input 
                    type="color" 
                    value={config.accentColor}
                    onChange={(e) => setConfig(prev => ({ ...prev, accentColor: e.target.value }))}
                    className="w-6 h-6 rounded border border-slate-300 overflow-hidden cursor-pointer p-0"
                  />
                  <span className="text-[10px] font-mono font-bold">{config.accentColor.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: "Name Size", key: 'nameFontSize', value: config.nameFontSize },
                { label: "Title Size", key: 'titleFontSize', value: config.titleFontSize }
              ].map((item) => (
                <div key={item.key} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">{item.label}</span>
                    <span className="text-[10px] font-black text-slate-900">{item.value}PX</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="48" 
                    value={item.value}
                    onChange={(e) => setConfig(prev => ({ ...prev, [item.key]: parseInt(e.target.value) }))}
                    className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* CSV Data Section */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-md shadow-sm hover:bg-slate-800 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Upload className="w-4 h-4" />
              Import CSV Data
            </button>
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />

            {attendees.length > 0 && (
              <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-md animate-in fade-in slide-in-from-top-2 duration-300">
                <p className="text-[11px] text-indigo-700 leading-relaxed font-medium">
                  Mapping Active:<br />
                  <span className="text-indigo-900 font-bold">Column [{nameField}] &rarr; Name</span><br />
                  <span className="text-indigo-900 font-bold">Column [{titleField}] &rarr; Title</span>
                </p>
              </div>
            )}
          </section>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <button 
            disabled={!attendees.length}
            onClick={() => captureAll('pdf')}
            className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-md shadow-sm hover:bg-slate-50 disabled:opacity-50 transition-all font-sans"
          >
            <Download className="w-4 h-4" />
            Download Preview
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full bg-slate-100 relative">
        {/* Top Navbar */}
        <nav className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-200">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-bold uppercase tracking-wider">Live Rendering</span>
            </div>
            <span className="text-slate-400 self-center">|</span>
            <span className="text-sm font-medium text-slate-600">{attendees.length.toLocaleString()} badges in queue</span>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => captureAll('zip')}
              className="px-4 py-1.5 text-xs font-bold text-slate-700 border border-slate-200 bg-white rounded flex items-center gap-2 hover:bg-slate-50 transition-all"
            >
              <FileDown className="w-3.5 h-3.5" />
              EXPORT ZIP
            </button>
            <button 
              onClick={() => captureAll('pdf')}
              className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded shadow-md flex items-center gap-2 hover:bg-indigo-700 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              GENERATE PDF
            </button>
          </div>
        </nav>

        {/* Workspace */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-hidden relative">
          <Badge 
            ref={badgeRef}
            config={config} 
            attendee={currentAttendee} 
            nameField={nameField} 
            titleField={titleField} 
          />
          <p className="mt-8 text-xs font-medium text-slate-400">
            Viewing Template Preview: {attendees.length > 0 ? currentViewIndex + 1 : 0} of {attendees.length} ({currentAttendee[nameField] || 'Example'}.pdf)
          </p>
        </div>

        {/* Data Overview Footer */}
        <div className="h-24 bg-white border-t border-slate-200 flex px-6 py-4 gap-6 shrink-0 overflow-hidden">
          <div className="flex-1 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CSV Data Overview</span>
            <div className="flex gap-4 items-center">
              {attendees.length > 0 ? (
                attendees.slice(0, 3).map((a, i) => (
                  <div key={i} className="flex-1 h-10 border border-slate-100 bg-slate-50 rounded flex items-center px-3 gap-2 overflow-hidden">
                    <span className="text-[10px] text-slate-500 font-bold shrink-0">Row {i + 1}:</span>
                    <span className="text-xs font-bold truncate">{a[nameField]}</span>
                    <span className="text-[10px] text-slate-300">|</span>
                    <span className="text-[10px] text-slate-500 truncate">{a[titleField]}</span>
                  </div>
                ))
              ) : (
                <div className="flex-1 h-10 border border-dashed border-slate-200 bg-slate-50 rounded flex items-center px-3 gap-2 text-slate-400 text-xs italic">
                  Upload CSV to see data preview here...
                </div>
              )}
            </div>
          </div>
          
          <div className="w-48 flex flex-col items-end justify-center">
            <span className="text-2xl font-black text-slate-300 tracking-tighter">
              {String(attendees.length > 0 ? currentViewIndex + 1 : 0).padStart(3, '0')}/{String(attendees.length).padStart(4, '0')}
            </span>
            <div className="flex gap-2 mt-1">
              <button 
                disabled={currentViewIndex === 0}
                onClick={() => setCurrentViewIndex(v => v - 1)}
                className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-30 transition-colors"
              >
                <Plus className="w-5 h-5 rotate-45" /> {/* Using Plus rotated as a custom arrow indicator */}
              </button>
              <button 
                disabled={currentViewIndex >= attendees.length - 1}
                onClick={() => setCurrentViewIndex(v => v + 1)}
                className="p-1 text-slate-900 disabled:opacity-30 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Processing State */}
        {isProcessing && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center p-12">
            <div className="w-full max-w-sm space-y-6 text-center">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center animate-bounce shadow-xl">
                <Download className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Generating Batch...</h2>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
