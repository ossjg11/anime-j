import { motion } from 'framer-motion';
import { Sparkles, Pen, BookOpen, Swords } from 'lucide-react';

const features = [
  { icon: Pen, title: 'سيناريوهات احترافية', desc: 'كتابة سيناريوهات أنمي بجودة عالية' },
  { icon: BookOpen, title: 'أنمي جديد أو موجود', desc: 'أنشئ عالمك أو عدّل على أنمي تحبه' },
  { icon: Swords, title: 'سيناريو حي', desc: 'تفاعل مباشر مع الأحداث والشخصيات' },
  { icon: Sparkles, title: 'شخصيات مخصصة', desc: 'صمم شخصيتك الخاصة وكن البطل' },
];

export default function WelcomeScreen() {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-lg"
      >
        <div className="relative mx-auto mb-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary via-accent to-primary opacity-20 blur-xl absolute inset-0 m-auto"
          />
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center relative">
            <span className="text-3xl font-heading font-black text-white">أ</span>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-2">
          صانع سيناريوهات الأنمي
        </h1>
        <p className="text-muted-foreground text-sm mb-8">
          اكتب رسالة للبدء في إنشاء سيناريو أنمي احترافي
        </p>

        <div className="grid grid-cols-2 gap-3">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-card border border-border rounded-xl p-4 text-right hover:border-primary/30 transition-colors"
            >
              <f.icon className="h-5 w-5 text-primary mb-2" />
              <h3 className="text-sm font-heading font-semibold text-foreground">{f.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}