import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Pin, PinOff, Pencil, Check, X, Image, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConversationList({ conversations, activeId, onSelect, onNew, onDelete, onPin, onRename, onOpenMedia }) {
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const pinned = conversations.filter(c => c.metadata?.pinned);
  const unpinned = conversations.filter(c => !c.metadata?.pinned);
  const sorted = [...pinned, ...unpinned];

  const startRename = (e, conv) => {
    e.stopPropagation();
    setRenamingId(conv.id);
    setRenameValue(conv.metadata?.name || 'محادثة جديدة');
  };

  const confirmRename = (e, id) => {
    e.stopPropagation();
    if (renameValue.trim()) onRename(id, renameValue.trim());
    setRenamingId(null);
  };

  const cancelRename = (e) => {
    e.stopPropagation();
    setRenamingId(null);
  };

  return (
    <div className="flex flex-col h-full" dir="rtl">
      <div className="p-3 border-b border-border space-y-2">
        <Button onClick={onNew} className="w-full bg-primary hover:bg-primary/90 gap-2 font-heading text-sm">
          <Plus className="h-4 w-4" />
          محادثة جديدة
        </Button>
        <Button
          onClick={onOpenMedia}
          variant="outline"
          className="w-full border-border hover:bg-secondary gap-2 font-heading text-sm"
        >
          <Image className="h-4 w-4 text-primary" />
          إنشاء صور وفيديوهات
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {pinned.length > 0 && (
            <p className="text-xs text-muted-foreground px-2 pt-2 pb-1 font-heading">📌 مثبتة</p>
          )}
          <AnimatePresence>
            {sorted.map((conv) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all",
                  activeId === conv.id
                    ? "bg-primary/10 border border-primary/20"
                    : "hover:bg-secondary border border-transparent"
                )}
                onClick={() => onSelect(conv.id)}
              >
                {conv.metadata?.pinned
                  ? <Pin className="h-3.5 w-3.5 shrink-0 text-primary" />
                  : <MessageSquare className={cn("h-3.5 w-3.5 shrink-0", activeId === conv.id ? "text-primary" : "text-muted-foreground")} />
                }

                {renamingId === conv.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') confirmRename(e, conv.id); if (e.key === 'Escape') cancelRename(e); }}
                    onClick={e => e.stopPropagation()}
                    className="flex-1 bg-input text-foreground text-xs rounded px-1.5 py-0.5 outline-none border border-primary/40 font-body"
                    dir="rtl"
                  />
                ) : (
                  <span className="text-xs truncate flex-1 text-right font-body">
                    {conv.metadata?.name || 'محادثة جديدة'}
                  </span>
                )}

                {renamingId === conv.id ? (
                  <div className="flex gap-0.5 shrink-0">
                    <button onClick={e => confirmRename(e, conv.id)} className="p-1 rounded hover:bg-primary/20">
                      <Check className="h-3 w-3 text-primary" />
                    </button>
                    <button onClick={cancelRename} className="p-1 rounded hover:bg-destructive/20">
                      <X className="h-3 w-3 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={e => { e.stopPropagation(); onPin(conv.id, !conv.metadata?.pinned); }} className="p-1 rounded hover:bg-secondary">
                      {conv.metadata?.pinned
                        ? <PinOff className="h-3 w-3 text-muted-foreground" />
                        : <Pin className="h-3 w-3 text-muted-foreground" />
                      }
                    </button>
                    <button onClick={e => startRename(e, conv)} className="p-1 rounded hover:bg-secondary">
                      <Pencil className="h-3 w-3 text-muted-foreground" />
                    </button>
                    <button onClick={e => { e.stopPropagation(); onDelete(conv.id); }} className="p-1 rounded hover:bg-destructive/10">
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {conversations.length === 0 && (
            <p className="text-center text-muted-foreground text-xs py-8 font-body">
              لا توجد محادثات بعد
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}