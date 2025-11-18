'use client';

import React from 'react';
import {
  Plus,
  Save,
  Download,
  Upload,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize,
  Share2,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface ToolbarProps {
  onAddNode?: () => void;
  onSave?: () => void;
  onExport?: () => void;
  onImport?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onFitView?: () => void;
  onShare?: () => void;
  onSettings?: () => void;
  onAiAssist?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  isSaving?: boolean;
  className?: string;
}

export default function Toolbar({
  onAddNode,
  onSave,
  onExport,
  onImport,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  onShare,
  onSettings,
  onAiAssist,
  canUndo = false,
  canRedo = false,
  isSaving = false,
  className,
}: ToolbarProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-3 bg-white border-b border-gray-200',
        className
      )}
    >
      {/* Primary actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onAddNode}
          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          title="Add node"
        >
          <Plus className="h-4 w-4" />
          Add Node
        </button>

        <button
          onClick={onAiAssist}
          className="inline-flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
          title="AI Assistant"
        >
          <Sparkles className="h-4 w-4" />
          AI Assist
        </button>
      </div>

      <div className="h-6 w-px bg-gray-300" />

      {/* Edit actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={cn(
            'p-2 rounded-lg transition-colors',
            canUndo
              ? 'hover:bg-gray-100 text-gray-700'
              : 'text-gray-400 cursor-not-allowed'
          )}
          title="Undo"
        >
          <Undo className="h-4 w-4" />
        </button>

        <button
          onClick={onRedo}
          disabled={!canRedo}
          className={cn(
            'p-2 rounded-lg transition-colors',
            canRedo
              ? 'hover:bg-gray-100 text-gray-700'
              : 'text-gray-400 cursor-not-allowed'
          )}
          title="Redo"
        >
          <Redo className="h-4 w-4" />
        </button>
      </div>

      <div className="h-6 w-px bg-gray-300" />

      {/* View actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onZoomIn}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>

        <button
          onClick={onZoomOut}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>

        <button
          onClick={onFitView}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Fit view"
        >
          <Maximize className="h-4 w-4" />
        </button>
      </div>

      <div className="h-6 w-px bg-gray-300" />

      {/* File actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onSave}
          disabled={isSaving}
          className={cn(
            'inline-flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm',
            isSaving
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'hover:bg-gray-100 text-gray-700'
          )}
          title="Save"
        >
          <Save className="h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save'}
        </button>

        <button
          onClick={onExport}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Export"
        >
          <Download className="h-4 w-4" />
        </button>

        <button
          onClick={onImport}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Import"
        >
          <Upload className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1" />

      {/* Right side actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onShare}
          className="inline-flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          title="Share"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>

        <button
          onClick={onSettings}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
          title="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
