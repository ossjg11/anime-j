import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Image, Video, Sparkles, Download, Loader2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const IMAGE_STYLES = [
  { label: 'أنمي احترافي', value: 'professional anime art style, studio quality, vibrant colors, detailed linework' },
  { label: 'أنمي سينمائي', value: 'cinematic anime style, dramatic lighting, ultra detailed, Makoto Shinkai art style' },
  { label: 'فانتازيا ملحمية', value: 'epic fantasy anime illustration, magical atmosphere, hyper detailed, god rays lighting' },
  { label: 'داكن وغامض', value: 'dark moody anime art, gothic atmosphere, deep shadows, dramatic contrast, ultra detailed' },
  { label: 'واقعي جداً', value: 'ultra realistic anime art, photorealistic, 8K resolution, incredibly detailed, perfect anatomy' },
];

export default function MediaCreator({ onClose }) {
  const [tab, setTab] = useState('image');
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(IMAGE_STYLES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const enhancePrompt = (userPrompt, style) => {
    return `${userPrompt}, ${style.value}, masterpiece, best quality, highly detailed, sharp focus, 8K resolution, award winning art`;
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setResult(null);
    setError('');

    const fullPrompt = enhancePrompt(prompt, selectedStyle);

    const res = await base44.integrations.Core.GenerateImage({ prompt: fullPrompt });
    if (res?.url) {
      setResult(res.url);
    } else {
      setError('حدث خطأ أثناء الإنشاء، حاول مرة أخرى.');
    }
    setIsGenerating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-base font-heading font-bold text-foreground">إنشاء صور وفيديوهات</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-4 border-b border-border">
          <button
            onClick={() => { setTab('image'); setResult(null); }}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-heading transition-all",
              tab === 'image' ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            <Image className="h-4 w-4" /> صورة
          </button>
          <button
            onClick={() => { setTab('video'); setResult(null); }}
            className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-heading transition-all",
              tab === 'video' ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            <Video className="h-4 w-4" /> فيديو
          </button>
        </div>

        <div className="p-5 space-y-4">
          {tab === 'image' ? (
            <>
              {/* Style selector */}
              <div>
                <label className="text-sm font-heading text-muted-foreground mb-2 block">أسلوب الصورة</label>
                <div className="flex flex-wrap gap-2">
                  {IMAGE_STYLES.map(style => (
                    <button
                      key={style.value}
                      onClick={() => setSelectedStyle(style)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-body transition-all border",
                        selectedStyle.value === style.value
                          ? "bg-primary/20 border-primary text-primary"
                          : "bg-secondary border-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt */}
              <div>
                <label className="text-sm font-heading text-muted-foreground mb-2 block">وصف الصورة</label>
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="مثال: شخصية أنمي بشعر أزرق طويل تقف أمام قمر كامل، ترتدي زي محارب..."
                  rows={4}
                  dir="rtl"
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground font-body resize-none outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 font-heading gap-2"
              >
                {isGenerating ? <><Loader2 className="h-4 w-4 animate-spin" /> جاري الإنشاء...</> : <><Sparkles className="h-4 w-4" /> إنشاء الصورة</>}
              </Button>

              {error && <p className="text-destructive text-sm text-center font-body">{error}</p>}

              {/* Result */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <img src={result} alt="Generated" className="w-full rounded-xl border border-border" />
                    <a
                      href={result}
                      download="anime-image.png"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-secondary hover:bg-secondary/80 text-foreground text-sm font-heading py-2.5 rounded-xl transition-colors border border-border"
                    >
                      <Download className="h-4 w-4" /> تحميل الصورة
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
                <Video className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-heading font-bold text-foreground">إنشاء الفيديو</h3>
              <p className="text-muted-foreground text-sm font-body max-w-xs">
                ميزة إنشاء الفيديوهات قادمة قريباً! ستتمكن من إنشاء مقاطع فيديو أنمي أسطورية بجودة عالية.
              </p>
              <div className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-xl">
                <span className="text-primary text-sm font-heading">قريباً ✨</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}