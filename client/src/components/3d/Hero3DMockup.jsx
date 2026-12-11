import { useState } from 'react';
import {
  CalendarCheck, TrendingUp, Layers, CheckCircle2,
  FolderKanban, ArrowUpRight, Zap, Sparkles, Box
} from 'lucide-react';
import Card3DTilt from './Card3DTilt';

export default function Hero3DMockup() {
  const [is3DMode, setIs3DMode] = useState(true);

  return (
    <div className="mt-16 max-w-5xl mx-auto relative">
      {/* 3D Perspective Mode Toggle Pill */}
      <div className="flex justify-center mb-6">
        <button
          onClick={() => setIs3DMode(!is3DMode)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 shadow-md ${
            is3DMode
              ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-primary-500/30 ring-2 ring-primary-400/50'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
          }`}
        >
          <Box className={`w-4 h-4 ${is3DMode ? 'animate-bounce-subtle' : ''}`} />
          <span>{is3DMode ? '✨ 3D Isometric View Active' : 'Switch to 3D Isometric View'}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 uppercase tracking-widest font-mono">
            {is3DMode ? '3D' : '2D'}
          </span>
        </button>
      </div>

      <Card3DTilt
        maxTilt={is3DMode ? 18 : 8}
        scale={is3DMode ? 1.03 : 1.01}
        depth={40}
        className="w-full"
      >
        <div
          className={`transition-all duration-700 ${
            is3DMode
              ? 'transform [perspective:1400px] [transform-style:preserve-3d] [transform:rotateX(14deg)_rotateY(-10deg)_rotateZ(2deg)] shadow-[0_30px_70px_-15px_rgba(59,130,246,0.35)]'
              : 'shadow-2xl'
          }`}
        >
          {/* Floating Badge 1 - Top Left 3D Floating Layer */}
          <div
            style={{ transform: is3DMode ? 'translateZ(70px)' : 'translateZ(20px)' }}
            className="hidden lg:flex items-center gap-3 p-3.5 rounded-2xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-2xl absolute -top-8 -left-10 z-30 animate-float backdrop-blur-xl transition-transform duration-500"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shadow-sm">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-gray-900 dark:text-white">Daily Attendance</p>
              <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                ✓ 98.4% Checked In
              </p>
            </div>
          </div>

          {/* Floating Badge 2 - Bottom Right 3D Floating Layer */}
          <div
            style={{ transform: is3DMode ? 'translateZ(75px)' : 'translateZ(20px)' }}
            className="hidden lg:flex items-center gap-3 p-3.5 rounded-2xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-2xl absolute -bottom-8 -right-8 z-30 animate-float-reverse backdrop-blur-xl transition-transform duration-500"
          >
            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950/60 text-primary-600 flex items-center justify-center shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-gray-900 dark:text-white">Sprint Velocity</p>
              <p className="text-[11px] text-primary-600 font-semibold">↑ 42 Tasks Completed</p>
            </div>
          </div>

          {/* Main Mockup Container with 3D Depth */}
          <div className="rounded-3xl border border-gray-200/90 dark:border-gray-800 bg-gradient-to-b from-gray-50/90 via-white/90 to-gray-50/90 dark:from-gray-900/90 dark:via-gray-900/90 dark:to-gray-950/90 p-3 sm:p-5 backdrop-blur-2xl">
            <div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 text-left p-6 sm:p-8">
              {/* Fake Browser Window Controls */}
              <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400 hover:scale-125 transition-transform cursor-pointer" />
                  <div className="w-3 h-3 rounded-full bg-amber-400 hover:scale-125 transition-transform cursor-pointer" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400 hover:scale-125 transition-transform cursor-pointer" />
                  <span className="ml-3 text-xs text-gray-400 font-mono">https://jodify.app/dashboard</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    3D Engine Active
                  </span>
                </div>
              </div>

              {/* 3D Elevated Metrics Cards */}
              <div
                style={{ transform: is3DMode ? 'translateZ(35px)' : 'none' }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 transition-transform duration-500"
              >
                <div className="p-4 rounded-xl bg-gray-50/90 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 hover:border-primary-400 dark:hover:border-primary-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <p className="text-xs text-gray-500 font-medium">Active Projects</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">12</p>
                  <span className="text-[11px] text-emerald-500 font-semibold">↑ 3 this sprint</span>
                </div>
                <div className="p-4 rounded-xl bg-gray-50/90 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 hover:border-primary-400 dark:hover:border-primary-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <p className="text-xs text-gray-500 font-medium">Tasks Completed</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">184</p>
                  <span className="text-[11px] text-primary-500 font-semibold">92% on schedule</span>
                </div>
                <div className="p-4 rounded-xl bg-gray-50/90 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 hover:border-primary-400 dark:hover:border-primary-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <p className="text-xs text-gray-500 font-medium">Team Attendance</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">98.4%</p>
                  <span className="text-[11px] text-emerald-500 font-semibold">Present today</span>
                </div>
                <div className="p-4 rounded-xl bg-gray-50/90 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 hover:border-primary-400 dark:hover:border-primary-600 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <p className="text-xs text-gray-500 font-medium">Pending Approvals</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">2</p>
                  <span className="text-[11px] text-amber-500 font-semibold">1 leave, 1 review</span>
                </div>
              </div>

              {/* 3D Elevated Kanban Columns Preview */}
              <div
                style={{ transform: is3DMode ? 'translateZ(45px)' : 'none' }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 transition-transform duration-500"
              >
                {/* Column 1: To Do */}
                <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/30">
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span className="text-amber-600 dark:text-amber-400">To Do</span>
                    <span className="bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">4</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-200/60 dark:border-gray-700 text-xs hover:border-primary-400 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded">Security</span>
                      <span className="text-[10px] text-red-500 font-semibold">Urgent</span>
                    </div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">JWT Token Rotation API</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 text-[10px] text-gray-400">
                      <span>Assigned: Alex R.</span>
                      <span>Tomorrow</span>
                    </div>
                  </div>
                </div>

                {/* Column 2: In Progress */}
                <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/30">
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span className="text-blue-600 dark:text-blue-400">In Progress</span>
                    <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">6</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-blue-200/60 dark:border-blue-900/60 text-xs hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">Frontend</span>
                      <span className="text-[10px] text-amber-500 font-semibold">High</span>
                    </div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">Interactive 3D Kanban Board</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 text-[10px] text-gray-400">
                      <span>Assigned: Sarah M.</span>
                      <span className="text-blue-500 font-semibold">80% Done</span>
                    </div>
                  </div>
                </div>

                {/* Column 3: Completed */}
                <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/30">
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span className="text-emerald-600 dark:text-emerald-400">Completed</span>
                    <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">18</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-emerald-200/60 dark:border-emerald-900/60 text-xs hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">Database</span>
                      <span className="text-[10px] text-emerald-500 font-semibold">Done ✓</span>
                    </div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">PostgreSQL Schema & Indexing</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 text-[10px] text-gray-400">
                      <span>Reviewed: Admin</span>
                      <span className="text-emerald-500">Verified</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card3DTilt>
    </div>
  );
}
