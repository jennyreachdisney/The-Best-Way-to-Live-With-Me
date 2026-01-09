import React, { useState } from 'react';
import { ManualEntry } from '../types';
import { Check, Plus, Trash2, Award, Sparkles, Edit2, MessageCircle, Save, X, CornerDownRight } from 'lucide-react';

interface ManualItemProps {
  entry: ManualEntry;
  onIncrement: (id: string) => void;
  onUpdate: (id: string, newContent: string) => void;
  onDelete: (id: string) => void;
  onAddComment: (entryId: string, content: string) => void;
  onDeleteComment: (entryId: string, commentId: string) => void;
}

export const ManualItem: React.FC<ManualItemProps> = ({ 
  entry, 
  onIncrement, 
  onUpdate, 
  onDelete,
  onAddComment,
  onDeleteComment
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(entry.content);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const isConfirmed = entry.usageCount >= 3;
  const comments = entry.comments || [];

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      onUpdate(entry.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(entry.content);
    setIsEditing(false);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      onAddComment(entry.id, commentText.trim());
      setCommentText('');
      setShowComments(true); // Auto expand when adding
    }
  };

  return (
    <div 
      className={`
        relative overflow-hidden rounded-xl bg-white p-4 sm:p-5 transition-all duration-300
        ${isConfirmed 
          ? 'border-4 border-yellow-400 shadow-lg shadow-yellow-100 ring-2 ring-yellow-50' 
          : 'border border-gray-200 shadow-sm hover:shadow-md'
        }
      `}
    >
      {/* Background decoration for confirmed items */}
      {isConfirmed && (
        <div className="absolute -right-4 -top-4 text-yellow-100 opacity-50 pointer-events-none">
          <Award size={80} />
        </div>
      )}

      <div className="relative z-10 flex flex-col gap-3 sm:gap-4">
        {/* Header Row: Content & Actions */}
        <div className="flex justify-between items-start gap-3 sm:gap-4">
          <div className="flex-1">
            {isEditing ? (
              <div className="flex flex-col gap-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-800"
                  rows={2}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveEdit}
                    className="flex items-center gap-1 px-3 py-1 bg-indigo-600 text-white text-xs rounded-md hover:bg-indigo-700"
                  >
                    <Save size={12} /> 저장
                  </button>
                  <button 
                    onClick={handleCancelEdit}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-md hover:bg-gray-300"
                  >
                    <X size={12} /> 취소
                  </button>
                </div>
              </div>
            ) : (
              <h3 className={`text-base sm:text-lg font-medium leading-relaxed break-keep ${isConfirmed ? 'text-gray-800 font-bold' : 'text-gray-700'}`}>
                {entry.content}
              </h3>
            )}
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
             {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-gray-400 hover:text-indigo-500 transition-colors p-1.5 rounded-full hover:bg-indigo-50"
                aria-label="수정"
              >
                <Edit2 size={16} />
              </button>
            )}
            <button 
              onClick={() => onDelete(entry.id)}
              className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-red-50"
              aria-label="삭제"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Status & Interaction Row */}
        <div className="flex flex-wrap items-center justify-between gap-y-2 mt-1">
          <div className="flex items-center gap-2">
            {isConfirmed ? (
              <span className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold border border-yellow-200 shadow-sm whitespace-nowrap">
                <Sparkles size={12} className="sm:w-[14px] sm:h-[14px]" />
                <span className="hidden sm:inline">공식 사용법</span>
                <span className="sm:hidden">공식</span>
              </span>
            ) : (
              <span className="text-gray-400 text-xs sm:text-sm bg-gray-50 px-2 py-1 rounded-md border border-gray-100 whitespace-nowrap">
                검증 중...
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 ml-auto">
             <button
              onClick={() => setShowComments(!showComments)}
              className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${comments.length > 0 ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              <MessageCircle size={16} />
              {comments.length > 0 && <span className="text-xs">{comments.length}</span>}
            </button>
            <div className="h-3 sm:h-4 w-[1px] bg-gray-200"></div>
            <span className={`text-xs sm:text-sm font-mono ${isConfirmed ? 'text-yellow-600' : 'text-gray-500'}`}>
              <span className="hidden sm:inline">사용 </span>
              <span className="text-sm sm:text-lg font-bold">{entry.usageCount}</span>
              <span className="sm:hidden">회</span>
              <span className="hidden sm:inline">회</span>
            </span>
            <button
              onClick={() => onIncrement(entry.id)}
              className={`
                flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all active:scale-95 shadow-sm whitespace-nowrap
                ${isConfirmed
                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border border-yellow-200'
                  : 'bg-white border border-blue-200 text-blue-600 hover:bg-blue-50'
                }
              `}
            >
              <Plus size={14} className="sm:w-4 sm:h-4" />
              {isConfirmed ? '또 사용' : '사용'}
            </button>
          </div>
        </div>
      </div>

      {/* Comment Section (Accordion-style) */}
      {(showComments || comments.length > 0) && (
        <div className={`mt-4 pt-4 border-t border-gray-100 ${showComments ? 'block' : 'hidden'}`}>
          <div className="bg-gray-50 rounded-lg p-3 space-y-3">
             <p className="text-xs font-semibold text-gray-500 flex items-center gap-1">
               <CornerDownRight size={12} /> 추가 메모 (변형된 사용법 등)
             </p>
            
            {comments.length > 0 && (
              <ul className="space-y-2">
                {comments.map(comment => (
                  <li key={comment.id} className="group flex justify-between items-start text-sm bg-white p-2 rounded border border-gray-200">
                    <span className="text-gray-700">{comment.content}</span>
                    <button 
                      onClick={() => onDeleteComment(entry.id, comment.id)}
                      className="text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSubmitComment} className="flex gap-2 mt-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="메모를 남겨주세요..."
                className="flex-1 px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-md focus:ring-1 focus:ring-indigo-400 outline-none"
              />
              <button 
                type="submit"
                disabled={!commentText.trim()}
                className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-medium rounded-md hover:bg-indigo-600 disabled:bg-gray-300 transition-colors"
              >
                등록
              </button>
            </form>
          </div>
        </div>
      )}
      
      {/* Progress bar for unconfirmed items */}
      {!isConfirmed && (
        <div className="absolute bottom-0 left-0 h-1 bg-gray-50 w-full">
          <div 
            className="h-full bg-blue-400 transition-all duration-500"
            style={{ width: `${Math.min((entry.usageCount / 3) * 100, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
};