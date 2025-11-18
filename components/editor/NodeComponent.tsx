'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GripVertical, Plus, Trash2, Edit, Sparkles, Link as LinkIcon, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface NodeComponentProps extends NodeProps {
  data: {
    content: string;
    type: 'root' | 'branch' | 'leaf' | 'note';
    style?: {
      backgroundColor?: string;
      textColor?: string;
      borderColor?: string;
      borderWidth?: number;
      shape?: 'rectangle' | 'circle' | 'diamond' | 'rounded';
      fontSize?: number;
    };
    metadata?: {
      icon?: string;
      emoji?: string;
      link?: string;
      notes?: string;
      priority?: 'low' | 'medium' | 'high';
      completed?: boolean;
    };
    onEdit?: () => void;
    onDelete?: () => void;
    onAddChild?: () => void;
    onAiSuggest?: () => void;
  };
}

const NodeComponent = memo(({ data, selected }: NodeComponentProps) => {
  const {
    content,
    type,
    style,
    metadata,
    onEdit,
    onDelete,
    onAddChild,
    onAiSuggest,
  } = data;

  const getShapeClass = () => {
    switch (style?.shape || 'rounded') {
      case 'circle':
        return 'rounded-full aspect-square';
      case 'diamond':
        return 'rotate-45';
      case 'rectangle':
        return 'rounded-none';
      default:
        return 'rounded-lg';
    }
  };

  const getPriorityColor = () => {
    switch (metadata?.priority) {
      case 'high':
        return 'border-red-500';
      case 'medium':
        return 'border-yellow-500';
      case 'low':
        return 'border-green-500';
      default:
        return '';
    }
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'root':
        return 'font-semibold text-lg border-4';
      case 'branch':
        return 'font-medium border-2';
      case 'leaf':
        return 'border-2';
      case 'note':
        return 'border-dashed border-2';
      default:
        return 'border-2';
    }
  };

  return (
    <div className="relative">
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-blue-500 border-2 border-white"
      />

      <div
        className={cn(
          'px-4 py-3 shadow-md bg-white min-w-[150px] max-w-[300px] transition-all',
          getShapeClass(),
          getTypeStyles(),
          getPriorityColor(),
          selected && 'ring-2 ring-blue-500 ring-offset-2',
          metadata?.completed && 'opacity-60'
        )}
        style={{
          backgroundColor: style?.backgroundColor || '#ffffff',
          borderColor: style?.borderColor || '#d1d5db',
          borderWidth: style?.borderWidth || 2,
        }}
      >
        <div className="flex items-start gap-2">
          {/* Icon/Emoji */}
          {metadata?.emoji && (
            <span className="text-lg flex-shrink-0">{metadata.emoji}</span>
          )}
          {metadata?.icon && !metadata?.emoji && (
            <span className="text-lg flex-shrink-0">{metadata.icon}</span>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div
              className={cn(
                'text-sm break-words',
                metadata?.completed && 'line-through'
              )}
              style={{
                color: style?.textColor || '#000000',
                fontSize: style?.fontSize || 14,
              }}
            >
              {content}
            </div>

            {/* Notes preview */}
            {metadata?.notes && (
              <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                {metadata.notes}
              </div>
            )}

            {/* Metadata badges */}
            <div className="flex gap-1 mt-2 flex-wrap">
              {metadata?.link && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                  <LinkIcon className="h-3 w-3" />
                  Link
                </div>
              )}
              {metadata?.completed && (
                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                  <CheckCircle className="h-3 w-3" />
                  Done
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action buttons (shown when selected) */}
        {selected && (
          <div className="flex gap-1 mt-3 pt-2 border-t border-gray-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAddChild?.();
              }}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
              title="Add child node"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAiSuggest?.();
              }}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 rounded transition-colors"
              title="AI suggestions"
            >
              <Sparkles className="h-3 w-3" />
              AI
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.();
              }}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors"
              title="Edit node"
            >
              <Edit className="h-3 w-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              className="flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
              title="Delete node"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-blue-500 border-2 border-white"
      />
    </div>
  );
});

NodeComponent.displayName = 'NodeComponent';

export default NodeComponent;
