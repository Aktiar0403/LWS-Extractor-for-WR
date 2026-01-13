
import React from 'react';
import { LeaderboardEntry } from '../types';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
}

const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ entries }) => {
  return (
    <div className="bg-[#0a0a0a] border border-[#1a1a1a] shadow-2xl overflow-hidden flex flex-col h-[calc(100vh-250px)] relative">
      <div className="absolute top-0 left-0 w-1 h-full bg-[#111]"></div>
      <div className="bg-black border-b border-[#1a1a1a] px-8 py-5 flex items-center justify-between">
         <h3 className="font-black text-white text-xs uppercase tracking-[0.4em] italic">System_Output</h3>
         <div className="flex gap-4 items-center">
           <span className="text-[9px] text-gray-600 font-mono uppercase tracking-widest">Buffer_Index: R1-R200</span>
           <div className="flex gap-1">
             <div className="w-1.5 h-1.5 bg-red-900"></div>
             <div className="w-1.5 h-1.5 bg-yellow-900"></div>
             <div className="w-1.5 h-1.5 bg-green-900"></div>
           </div>
         </div>
      </div>
      
      <div className="overflow-auto flex-1 custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-black z-10">
            <tr className="text-gray-500 text-[9px] uppercase font-black border-b border-[#1a1a1a]">
              <th className="px-8 py-4 w-24">Rank</th>
              <th className="px-8 py-4 w-32">Alliance</th>
              <th className="px-8 py-4">Name</th>
              <th className="px-8 py-4 w-24 text-center">WZ</th>
              <th className="px-8 py-4 w-44 text-right">Power</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111]">
            {entries.map((entry) => (
              <tr 
                key={entry.rank} 
                className={`
                  transition-all group
                  ${entry.isFilled ? 'bg-[#39FF14]/5 hover:bg-[#39FF14]/10' : 'opacity-20'}
                `}
              >
                <td className="px-8 py-4">
                  <span className={`
                    font-mono font-black text-xs
                    ${entry.rank <= 3 ? 'neon-text underline decoration-2 underline-offset-4' : 'text-gray-600'}
                  `}>
                    {entry.rank.toString().padStart(3, '0')}
                  </span>
                </td>
                <td className="px-8 py-4 text-xs font-black neon-text uppercase tracking-wider">
                  {entry.isFilled ? (entry.alliance || '-') : ''}
                </td>
                <td className="px-8 py-4 text-xs font-bold text-white whitespace-pre-wrap break-all uppercase tracking-tight">
                  {entry.name || (entry.isFilled ? '' : <span className="text-gray-800">---</span>)}
                </td>
                <td className="px-8 py-4 text-center text-[10px] font-mono font-bold text-gray-500">
                  {entry.warzone || '-'}
                </td>
                <td className="px-8 py-4 text-right text-xs font-mono font-black text-white">
                  {entry.power || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="bg-black border-t border-[#1a1a1a] p-3 text-center">
        <p className="text-[7px] text-gray-700 font-black uppercase tracking-[0.8em]">End of Transmission</p>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #000;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #111;
          border: 1px solid #222;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #39FF14;
        }
      `}</style>
    </div>
  );
};

export default LeaderboardTable;
