
import React from 'react';
import { LeaderboardEntry } from '../types';
import * as XLSX from 'xlsx';

interface ControlsProps {
  entries: LeaderboardEntry[];
  warzone: string;
  disabled?: boolean;
}

const Controls: React.FC<ControlsProps> = ({ entries, warzone, disabled }) => {
  const downloadXLSX = () => {
    // Sequence: Rank-Alliance-Name-Warzone-Power
    const data = entries.map(e => ({
      'Rank': e.rank,
      'Alliance': e.alliance || '',
      'Name': e.name,
      'Warzone': e.warzone || '',
      'Power': e.power ? e.power.replace(/,/g, '') : ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const wscols = [{ wch: 8 }, { wch: 15 }, { wch: 30 }, { wch: 10 }, { wch: 20 }];
    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leaderboard");

    // File naming requirement: data + warzone
    const cleanWZ = (warzone || 'UNKNOWN').replace(/[^a-zA-Z0-9]/g, '');
    const fileName = `data_${cleanWZ}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const filled = entries.filter(e => e.isFilled).length;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xs font-black mb-1 flex items-center gap-3 text-white uppercase tracking-[0.3em]">
        <i className="fa-solid fa-file-export neon-text"></i> IO Actions
      </h2>
      <button
        onClick={downloadXLSX}
        disabled={disabled}
        className={`
          flex items-center justify-center gap-3 w-full py-5 px-6 rounded-none font-black uppercase tracking-[0.2em] transition-all text-[11px]
          ${disabled 
            ? 'bg-[#111] text-gray-700 border border-[#1a1a1a] cursor-not-allowed' 
            : 'neon-bg text-black shadow-lg neon-button active:scale-[0.98]'
          }
        `}
      >
        <i className="fa-solid fa-file-excel text-sm"></i>
        Export data_{warzone || '???'}.xlsx
      </button>
      
      <div className="space-y-4">
        <div className="p-4 bg-black border border-[#1a1a1a] rounded-none">
          <p className="text-[8px] text-[#39FF14] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <i className="fa-solid fa-shield-halved"></i> Data Validation
          </p>
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] text-gray-500 font-bold uppercase">Integrity:</span>
            <span className={`text-[9px] font-mono font-black ${filled === 200 ? 'text-[#39FF14]' : 'text-yellow-600'}`}>
              {filled === 200 ? 'COMPLETE' : 'PARTIAL'}
            </span>
          </div>
          <div className="w-full bg-gray-950 h-1 rounded-none overflow-hidden">
            <div className="neon-bg h-full transition-all duration-500" style={{ width: `${(filled/200)*100}%` }}></div>
          </div>
        </div>

        <div className="p-4 bg-black border border-[#1a1a1a] rounded-none">
          <p className="text-[8px] text-gray-600 font-bold uppercase leading-relaxed tracking-tight">
            SYSTEM_ADVISORY: Manual review required for Rank names containing [Brackets]. Report lists specific rows above.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Controls;
