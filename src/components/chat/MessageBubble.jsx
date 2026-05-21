import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, CheckCircle2, Loader2, Clock, ChevronRight, Zap, AlertCircle, FileText } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const FunctionDisplay = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false);
  const name = toolCall?.name || 'وظيفة';
  const status = toolCall?.status || 'pending';
  const results = toolCall?.results;
  const displayProjection = toolCall?.display_projection;
  const hideDetails = !!displayProjection?.hide_details && !!displayProjection?.details_redacted;

  const parsedResults = (() => {
    if (!results) return null;
    try { return typeof results === 'string' ? JSON.parse(results) : results; }
    catch { return results; }
  })();

  const isError = results && (
    (typeof results === 'string' && /error|failed/i.test(results)) ||
    (parsedResults?.success === false)
  );

  const statusConfig = {
    pending: { icon: Clock, color: 'text-muted-foreground', text: 'قيد الانتظار' },
    running: { icon: Loader2, color: 'text-primary', text: 'جاري التنفيذ...', spin: true },
    in_progress: { icon: Loader2, color: 'text-primary', text: 'جاري التنفيذ...', spin: true },
    completed: isError
      ? { icon: AlertCircle, color: 'text-destructive', text: 'فشل' }
      : { icon: CheckCircle2, color: 'text-green-500', text: 'تم بنجاح' },
    success: { icon: CheckCircle2, color: 'text-green-500', text: 'تم بنجاح' },
    failed: { icon: AlertCircle, color: 'text-destructive', text: 'فشل' },
    error: { icon: AlertCircle, color: 'text-destructive', text: 'فشل' }
  }[status] || { icon: Zap, color: 'text-muted-foreground', text: '' };

  const Icon = statusConfig.icon;

  if (hideDetails) {
    const isActive = status === 'running' || status === 'pending' || status === 'in_progress';
    const isFailed = status === 'failed' || status === 'error' || isError;
    const StateIcon = isActive ? Loader2 : isFailed ? AlertCircle : CheckCircle2;
    const label = isActive ? displayProjection.active_label : isFailed ? displayProjection.error_label : displayProjection.label;
    return (
      <div className="mt-2 text-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-secondary text-secondary-foreground">
          <FileText className="h-3 w-3 text-muted-foreground" />
          <span>{label || statusConfig.text}</span>
          <StateIcon className={cn("h-3 w-3", isActive && "animate-spin text-primary", isFailed && "text-destructive", !isActive && !isFailed && "text-green-500")} />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2 text-xs">
      <button onClick={() => setExpanded(!expanded)} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all hover:bg-secondary/50", expanded ? "bg-secondary border-border" : "bg-card border-border")}>
        <Icon className={cn("h-3 w-3", statusConfig.color, statusConfig.spin && "animate-spin")} />
        <span className="text-foreground/80">{name}</span>
        {statusConfig.text && <span className={cn("text-muted-foreground", isError && "text-destructive")}>• {statusConfig.text}</span>}
        {!statusConfig.spin && (toolCall.arguments_string || results) && <ChevronRight className={cn("h-3 w-3 text-muted-foreground transition-transform mr-auto", expanded && "rotate-90")} />}
      </button>
      {expanded && !statusConfig.spin && (
        <div className="mt-1.5 mr-3 pr-3 border-r-2 border-border space-y-2">
          {toolCall.arguments_string && (
            <div>
              <div className="text-xs text-muted-foreground mb-1">المعاملات:</div>
              <pre className="bg-secondary rounded-md p-2 text-xs text-foreground/70 whitespace-pre-wrap">{(() => { try { return JSON.stringify(JSON.parse(toolCall.arguments_string), null, 2); } catch { return toolCall.arguments_string; } })()}</pre>
            </div>
          )}
          {parsedResults && (
            <div>
              <div className="text-xs text-muted-foreground mb-1">النتيجة:</div>
              <pre className="bg-secondary rounded-md p-2 text-xs text-foreground/70 whitespace-pre-wrap max-h-48 overflow-auto">{typeof parsedResults === 'object' ? JSON.stringify(parsedResults, null, 2) : parsedResults}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Detect if text is primarily Arabic
const isArabicText = (text) => {
  if (!text) return false;
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
  return arabicChars > text.length * 0.3;
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const textDir = isArabicText(message.content) ? 'rtl' : 'ltr';
  const textAlign = textDir === 'rtl' ? 'text-right' : 'text-left';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('تم النسخ');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("flex gap-3 group", isUser ? "justify-start flex-row-reverse" : "justify-start")}>
      {!isUser && (
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center mt-1 shrink-0">
          <span className="text-white text-xs font-heading font-bold">AI</span>
        </div>
      )}
      <div className={cn("max-w-[85%] relative", isUser && "flex flex-col items-end")}>
        {message.content && (
          <div className={cn("rounded-2xl px-4 py-3 relative", isUser ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border border-border rounded-tl-sm")}>
            {isUser ? (
              <p className={cn("text-sm leading-relaxed font-body", textAlign)} dir={textDir}>{message.content}</p>
            ) : (
              <div className="relative" dir={textDir}>
                <ReactMarkdown
                  className={cn("text-sm prose prose-invert prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 font-body", textAlign)}
                  components={{
                    p: ({ children }) => <p className={cn("my-1.5 leading-relaxed text-foreground", textAlign)} dir={textDir}>{children}</p>,
                    strong: ({ children }) => <strong className="text-primary font-bold">{children}</strong>,
                    em: ({ children }) => <em className="text-accent">{children}</em>,
                    ul: ({ children }) => <ul className="my-1 mr-4 list-disc text-foreground">{children}</ul>,
                    ol: ({ children }) => <ol className="my-1 mr-4 list-decimal text-foreground">{children}</ol>,
                    li: ({ children }) => <li className="my-0.5 text-foreground">{children}</li>,
                    h1: ({ children }) => <h1 className="text-lg font-heading font-bold my-2 text-foreground">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-base font-heading font-bold my-2 text-foreground">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-sm font-heading font-semibold my-2 text-foreground">{children}</h3>,
                    blockquote: ({ children }) => <blockquote className="border-r-2 border-primary pr-3 my-2 text-muted-foreground">{children}</blockquote>,
                    code: ({ inline, children }) => inline
                      ? <code className="px-1 py-0.5 rounded bg-secondary text-accent text-xs">{children}</code>
                      : <pre className="bg-secondary rounded-lg p-3 my-2 overflow-x-auto"><code className="text-xs text-foreground/80">{children}</code></pre>,
                    a: ({ children, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-primary underline">{children}</a>,
                  }}
                >
                  {message.content}
                </ReactMarkdown>
                <button onClick={handleCopy} className="absolute top-0 left-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-secondary">
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
                </button>
              </div>
            )}
          </div>
        )}
        {message.tool_calls?.length > 0 && (
          <div className="space-y-1 mt-1">
            {message.tool_calls.map((toolCall, idx) => (
              <FunctionDisplay key={idx} toolCall={toolCall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}