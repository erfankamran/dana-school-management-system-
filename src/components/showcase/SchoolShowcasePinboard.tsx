import React, { useState, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { sanitizeText } from '../../lib/security';
import {
  Heart,
  Bookmark,
  Share2,
  Sparkles,
  Search,
  Compass,
  Building2,
  Trophy,
  Cpu,
  Palette,
  Dumbbell,
  Users2,
  Calendar,
  Eye,
  CheckCircle2,
  Download,
  X
} from 'lucide-react';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';

export interface SchoolPin {
  id: string;
  titleFa: string;
  titleEn: string;
  category: 'labs' | 'honors' | 'campus' | 'arts' | 'sports' | 'startups' | 'testimonials';
  categoryFa: string;
  categoryEn: string;
  imageUrl: string;
  aspectRatio: 'tall' | 'wide' | 'square';
  descriptionFa: string;
  descriptionEn: string;
  author: {
    nameFa: string;
    nameEn: string;
    roleFa: string;
    roleEn: string;
    avatar: string;
  };
  likesCount: number;
  savesCount: number;
  tags: string[];
  featured?: boolean;
}

const initialPins: SchoolPin[] = [
  {
    id: 'pin-1',
    titleFa: 'آزمایشگاه مرجع هوش مصنوعی و رباتیک دانا',
    titleEn: 'Dana AI & Robotics Innovation Lab',
    category: 'labs',
    categoryFa: 'فناوری و آزمایشگاه',
    categoryEn: 'Tech & Labs',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'tall',
    descriptionFa: 'تجهیز شده به بردهای پردازش عصبی، سیستم‌های بینایی ماشین و چاپگرهای سه‌بعدی صنعتی برای پروژه‌های عملی دانش‌آموزان دوره‌های متوسطه.',
    descriptionEn: 'Equipped with neural processing units, computer vision hardware and industrial 3D printers for high school student innovations.',
    author: {
      nameFa: 'مهندس حسینی‌راد',
      nameEn: 'Eng. Hosseini',
      roleFa: 'مدیر دپارتمان هوش مصنوعی',
      roleEn: 'Head of AI Dept',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 342,
    savesCount: 129,
    tags: ['هوش_مصنوعی', 'رباتیک', 'تکنولوژی', 'مسابقات_جهانی'],
    featured: true
  },
  {
    id: 'pin-2',
    titleFa: 'رصدخانه دیجیتال و کانون نجوم پردیس',
    titleEn: 'Digital Observatory & Astronomy Dome',
    category: 'campus',
    categoryFa: 'معماری و پردیس',
    categoryEn: 'Campus Spaces',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'square',
    descriptionFa: 'گنبد رصدخانه مجهز به تلسکوپ اشمیت-کاسگرین ۱۴ اینچ با ثبت داده‌های طیف‌سنجی در شب‌های رصدی دانش‌آموزی.',
    descriptionEn: 'Equipped with a 14-inch Schmidt-Cassegrain telescope and spectroscopic imaging for student stargazing expeditions.',
    author: {
      nameFa: 'دکتر مریم شمس',
      nameEn: 'Dr. Shams',
      roleFa: 'استاد راهنمای المپیاد نجوم',
      roleEn: 'Astronomy Mentor',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 512,
    savesCount: 240,
    tags: ['رصدخانه', 'نجوم', 'المپیاد', 'پردیس_علمی'],
    featured: true
  },
  {
    id: 'pin-3',
    titleFa: 'کسب مدال طلای المپیاد جهانی ریاضی ۲۰۲۶',
    titleEn: 'Gold Medal at International Math Olympiad',
    category: 'honors',
    categoryFa: 'افتخارات و مفاخر',
    categoryEn: 'Honors & Hall of Fame',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'tall',
    descriptionFa: 'افتخارآفرینی تیم ۳ نفره مجتمع دانا در مسابقات بین‌المللی ریاضیات و کسب رتبه اول تیمی در میان ۴۲ کشور شرکت‌کننده.',
    descriptionEn: 'Dana Academy math delegation achieved gold medal honor and ranked #1 overall team among 42 participating nations.',
    author: {
      nameFa: 'دبیرخانه مفاخر دانا',
      nameEn: 'Honors Secretariat',
      roleFa: 'روابط عمومی مجتمع',
      roleEn: 'Public Relations',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 894,
    savesCount: 418,
    tags: ['مدال_طلا', 'المپیاد_ریاضی', 'نخبگان', 'افتخار_ملی'],
    featured: true
  },
  {
    id: 'pin-4',
    titleFa: 'کتابخانه شیشه‌ای و فضای مطالعه الهام‌بخش',
    titleEn: 'Acoustic Glass Library & Study Commons',
    category: 'campus',
    categoryFa: 'معماری و پردیس',
    categoryEn: 'Campus Spaces',
    imageUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'wide',
    descriptionFa: 'بیش از ۲۵ هزار جلد کتاب تخصصی، دسترسی مستقیم به ژورنال‌های علمی جهانی (IEEE و Springer) و سالن مطالعه اختصاصی کنکور.',
    descriptionEn: 'Over 25,000 reference volumes, direct digital access to global research databases and tranquil silent focus alcoves.',
    author: {
      nameFa: 'خانم مهندس معتمدی',
      nameEn: 'Ms. Motamedi',
      roleFa: 'مدیر کتابخانه و اسناد علمی',
      roleEn: 'Chief Librarian',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 420,
    savesCount: 198,
    tags: ['کتابخانه', 'فضای_آرام', 'ژورنال_علمی', 'پردیس']
  },
  {
    id: 'pin-5',
    titleFa: 'فستیوال سالانه تئاتر و هنرهای تجسمی',
    titleEn: 'Annual Student Arts & Theater Showcase',
    category: 'arts',
    categoryFa: 'هنر و فستیوال',
    categoryEn: 'Arts & Culture',
    imageUrl: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'square',
    descriptionFa: 'اجرای نمایش‌های برگزیده تئاتر، نمایشگاه نقاشی و عکاسی پرتره با حضور اساتید برجسته هنر و اولیای گرامی.',
    descriptionEn: 'Student original theater performances, gallery exhibitions and photography showcases with distinguished art critics.',
    author: {
      nameFa: 'استاد فرهاد رحیمی',
      nameEn: 'Prof. Rahimi',
      roleFa: 'مدیر آتلیه هنر و رسانه',
      roleEn: 'Head of Visual Arts',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 388,
    savesCount: 154,
    tags: ['تئاتر', 'هنر_تجسمی', 'استعدادیابی', 'نمایشگاه']
  },
  {
    id: 'pin-6',
    titleFa: 'مجتمع ورزش‌های چندمنظوره و آکادمی تندرستی',
    titleEn: 'Multi-Sport Gymnasium & Fitness Academy',
    category: 'sports',
    categoryFa: 'ورزش و تندرستی',
    categoryEn: 'Sports & Health',
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'tall',
    descriptionFa: 'زمین فوتسال و بسکتبال با کف‌پوش استاندارد فدراسیون، دیواره صخره‌نوردی سالنی و پایش مداوم سلامت فیزیولوژیک دانش‌آموزان.',
    descriptionEn: 'Olympic-certified indoor futsal/basketball courts, bouldering wall and personalized fitness tracking profiles.',
    author: {
      nameFa: 'کاپیتان مرادی',
      nameEn: 'Coach Moradi',
      roleFa: 'سرمربی تربیت‌بدنی',
      roleEn: 'Athletic Director',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 615,
    savesCount: 280,
    tags: ['ورزش', 'صخره‌نوردی', 'بسکتبال', 'سلامت_جسمانی']
  },
  {
    id: 'pin-7',
    titleFa: 'استودیوی استارتاپ و کارآفرینی نوجوانان',
    titleEn: 'Student Entrepreneurship & Incubator',
    category: 'startups',
    categoryFa: 'استارتاپ و نوآوری',
    categoryEn: 'Startups & Ideas',
    imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'wide',
    descriptionFa: 'تیم‌های دانش‌آموزی طرح‌های کسب‌وکار نوآورانه خود را در روز دمو (Demo Day) در حضور سرمایه‌گذاران خطرپذیر ارائه می‌دهند.',
    descriptionEn: 'Student teams pitch innovative venture solutions during annual Demo Day in front of angel mentors and investors.',
    author: {
      nameFa: 'شتاب‌دهنده دانش‌آموزی دانا',
      nameEn: 'Dana Incubator',
      roleFa: 'کانون کارآفرینی',
      roleEn: 'Entrepreneurship Cell',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 476,
    savesCount: 310,
    tags: ['استارتاپ', 'خلاقیت', 'دمودی', 'تیم‌سازی']
  },
  {
    id: 'pin-8',
    titleFa: 'رستوران ارگانیک و آکادمی تغذیه سالم',
    titleEn: 'Farm-to-Table Organic Dining Hall',
    category: 'campus',
    categoryFa: 'معماری و پردیس',
    categoryEn: 'Campus Spaces',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'square',
    descriptionFa: 'منوی غذایی گرم و تازه زیر نظر متخصصان تغذیه با مواد اولیه ارگانیک برای تقویت تمرکز و شادابی ذهنی دانش‌آموزان.',
    descriptionEn: 'Daily chef-crafted nutritious meals prepared with farm-fresh ingredients to support cognitive endurance and vitality.',
    author: {
      nameFa: 'دپارتمان سلامت و تغذیه',
      nameEn: 'Health & Nutrition',
      roleFa: 'خدمات رفاهی مجتمع',
      roleEn: 'Campus Amenities',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 390,
    savesCount: 165,
    tags: ['تغذیه_سالم', 'رستوران_مدرسه', 'انرژی', 'پردیس']
  },
  {
    id: 'pin-9',
    titleFa: 'روایت اولیا: «تحول باورنکردنی در اعتمادبه‌نفس فرزندم»',
    titleEn: 'Parent Voice: "A Transformational Journey for My Son"',
    category: 'testimonials',
    categoryFa: 'روایات و نظرات',
    categoryEn: 'Parent Voices',
    imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=80',
    aspectRatio: 'tall',
    descriptionFa: '«در مجتمع دانا تنها درس خواندن هدف نیست؛ شخصیت‌سازی، آموزش تفکر انتقادی و کشف علایق واقعی بچه‌ها اولویت اول اساتید است.»',
    descriptionEn: '"At Dana Academy, education is more than rote memorization; personal growth, critical inquiry and empathy come first."',
    author: {
      nameFa: 'دکتر بهمن صابری',
      nameEn: 'Dr. Bahman Saberi',
      roleFa: 'پدر آرش صابری (پایه دهم)',
      roleEn: 'Parent of Grade 10 Student',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80'
    },
    likesCount: 520,
    savesCount: 228,
    tags: ['نظرات_اولیا', 'رشد_فردی', 'تربیت_نخبه', 'رضایت']
  }
];

export const SchoolShowcasePinboard: React.FC = () => {
  const { language, showToast } = useApp();

  const [pins, setPins] = useState<SchoolPin[]>(initialPins);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activePinDetails, setActivePinDetails] = useState<SchoolPin | null>(null);
  const [likedPinIds, setLikedPinIds] = useState<Record<string, boolean>>({});
  const [savedPinIds, setSavedPinIds] = useState<Record<string, boolean>>({});
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);

  // Tour Booking Form State
  const [tourForm, setTourForm] = useState({
    parentName: '',
    studentName: '',
    phone: '',
    grade: 'نهم',
    date: '۱۴۰۴/۰۷/۱۵',
    interest: 'المپیاد و فناوری'
  });
  const [tourBooked, setTourBooked] = useState(false);

  const categories = useMemo(
    () => [
      { id: 'all', labelFa: '✨ همه جلوه‌ها', labelEn: 'All Highlights', icon: Compass },
      { id: 'labs', labelFa: '🔬 هوش مصنوعی و آزمایشگاه', labelEn: 'AI & Labs', icon: Cpu },
      { id: 'honors', labelFa: '🏆 مدال‌ها و مفاخر', labelEn: 'Honors & Trophies', icon: Trophy },
      { id: 'campus', labelFa: '🏛️ معماری و پردیس', labelEn: 'Campus Vibe', icon: Building2 },
      { id: 'sports', labelFa: '⚽ ورزش و تندرستی', labelEn: 'Athletics & Sports', icon: Dumbbell },
      { id: 'arts', labelFa: '🎨 هنر و رویدادها', labelEn: 'Arts & Culture', icon: Palette },
      { id: 'startups', labelFa: '💡 استارتاپ و نوآوری', labelEn: 'Student Startups', icon: Sparkles },
      { id: 'testimonials', labelFa: '💬 روایات اولیا', labelEn: 'Parent Voices', icon: Users2 }
    ],
    []
  );

  const filteredPins = useMemo(() => {
    const q = deferredSearchQuery.toLowerCase().trim();
    return pins.filter(pin => {
      const matchesCategory = selectedCategory === 'all' || pin.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        pin.titleFa.toLowerCase().includes(q) ||
        pin.titleEn.toLowerCase().includes(q) ||
        pin.descriptionFa.toLowerCase().includes(q) ||
        pin.tags.some(t => t.toLowerCase().includes(q))
      );
    });
  }, [pins, selectedCategory, deferredSearchQuery]);

  const handleToggleLike = (pinId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isLiked = !!likedPinIds[pinId];
    setLikedPinIds(prev => ({ ...prev, [pinId]: !isLiked }));
    setPins(prev =>
      prev.map(p =>
        p.id === pinId ? { ...p, likesCount: p.likesCount + (isLiked ? -1 : 1) } : p
      )
    );
  };

  const handleToggleSave = (pin: SchoolPin, e: React.MouseEvent) => {
    e.stopPropagation();
    const isSaved = !!savedPinIds[pin.id];
    setSavedPinIds(prev => ({ ...prev, [pin.id]: !isSaved }));
    setPins(prev =>
      prev.map(p =>
        p.id === pin.id ? { ...p, savesCount: p.savesCount + (isSaved ? -1 : 1) } : p
      )
    );

    showToast(
      isSaved
        ? (language === 'fa' ? 'از برد ذخیره برداشته شد' : 'Removed from Board')
        : (language === 'fa' ? 'در برد شما ذخیره شد 📌' : 'Pinned to your Board 📌'),
      language === 'fa' ? `«${pin.titleFa}» در مجموعه پین‌های شما بروز شد.` : `"${pin.titleEn}" saved.`,
      'success'
    );
  };

  const handleBookTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanParent = sanitizeText(tourForm.parentName, 80);
    const cleanStudent = sanitizeText(tourForm.studentName, 80);
    const cleanPhone = sanitizeText(tourForm.phone, 20);
    if (!cleanParent || !cleanPhone) {
      showToast(
        language === 'fa' ? 'اطلاعات ناقص' : 'Incomplete form',
        language === 'fa' ? 'لطفاً نام ولی و شماره تماس را وارد نمایید.' : 'Please enter parent name and phone number.',
        'warning'
      );
      return;
    }
    setTourForm(prev => ({
      ...prev,
      parentName: cleanParent,
      studentName: cleanStudent,
      phone: cleanPhone
    }));
    setTourBooked(true);
    showToast(
      language === 'fa' ? 'تور حضوری با موفقیت ثبت شد 🎉' : 'Tour Scheduled Successfully 🎉',
      language === 'fa' ? `هماهنگی ساعت بازدید با شما از طریق شماره ${cleanPhone} انجام خواهد شد.` : 'Admissions team will call to confirm visit time.',
      'success'
    );
  };

  return (
    <div id="school-showcase-view" className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Grand Promotional Hero: Glassmorphic School Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 glass-panel border border-white/90 shadow-[0_20px_50px_rgba(0,0,0,0.06)] group">
        {/* Soft floating background ambient lights */}
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gradient-to-br from-rose-400/20 via-pink-300/15 to-amber-300/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-tr from-indigo-400/20 via-sky-300/15 to-emerald-300/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-600 text-white shadow-sm tracking-tight animate-bounce" style={{ animationDuration: '3s' }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ویترین رسمی و پروموت مجتمع آموزشی دانا' : 'Official Dana Academy Showcase'}</span>
            </span>
            <span className="glass-pill px-3 py-1 rounded-full text-xs font-medium text-zinc-700">
              {language === 'fa' ? 'ثبت‌نام سال تحصیلی ۱۴۰۴–۱۴۰۵ فعال شد' : 'Admissions Open 2025–26'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            {language === 'fa'
              ? 'تربیت نسل سرآمد؛ تلاقی دانش عمیق، خلاقیت پینترستی و انگیزه بی‌نهایت'
              : 'Empowering Next-Gen Leaders: Science, Creative Mastery & Limitless Purpose'}
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-2xl font-normal">
            {language === 'fa'
              ? 'مجتمع آموزشی بین‌المللی دانا با پردیس هوشمند ۲ هکتاری، رصدخانه اختصاصی، لابراتوار هوش مصنوعی و کادر برنده مدال‌های المپیاد، بستری ممتاز برای شکوفایی استعدادیابی فردی دانش‌آموزان فراهم آورده است.'
              : 'Dana Academy offers a world-class 2-hectare smart campus with an observatory dome, neural AI lab, and distinguished Olympiad medalist faculty.'}
          </p>

          {/* Quick Metrics in Glass Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 pt-2">
            <div className="glass-pill rounded-2xl p-3 text-center">
              <span className="block text-lg sm:text-xl font-bold text-rose-600 font-sans">۹۸.۴٪</span>
              <span className="text-[10px] text-zinc-500 font-medium">{language === 'fa' ? 'قبولی دانشگاه‌های برتر' : 'Top Uni Placements'}</span>
            </div>
            <div className="glass-pill rounded-2xl p-3 text-center">
              <span className="block text-lg sm:text-xl font-bold text-amber-600 font-sans">۱۴</span>
              <span className="text-[10px] text-zinc-500 font-medium">{language === 'fa' ? 'مدال المپیاد کشوری و جهانی' : 'Olympiad Medals'}</span>
            </div>
            <div className="glass-pill rounded-2xl p-3 text-center">
              <span className="block text-lg sm:text-xl font-bold text-sky-600 font-sans">۱:۸</span>
              <span className="text-[10px] text-zinc-500 font-medium">{language === 'fa' ? 'نسبت دبیر به دانش‌آموز' : 'Teacher-Student Ratio'}</span>
            </div>
            <div className="glass-pill rounded-2xl p-3 text-center">
              <span className="block text-lg sm:text-xl font-bold text-emerald-600 font-sans">۱۰۰٪</span>
              <span className="text-[10px] text-zinc-500 font-medium">{language === 'fa' ? 'تجهیزات هوشمند و آزمایشگاهی' : 'Smart Lab Facilities'}</span>
            </div>
          </div>

          {/* Promotional Action Triggers */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Button
              type="button"
              variant="pinterest"
              size="lg"
              onClick={() => {
                setTourBooked(false);
                setIsTourModalOpen(true);
              }}
              className="gap-2 shadow-[0_8px_25px_rgba(225,29,72,0.35)]"
            >
              <Calendar className="w-4 h-4" />
              <span>{language === 'fa' ? 'رزرو تور حضوری و بازدید از پردیس' : 'Schedule In-Person Campus Tour'}</span>
            </Button>

            <Button
              type="button"
              variant="glass"
              size="lg"
              onClick={() => {
                showToast(
                  language === 'fa' ? 'کاتالوگ جامع آماده شد' : 'Catalog Ready',
                  language === 'fa' ? 'بروشور معرفی مجتمع دانا (نسخه ۱۴۰۴) در حال دانلود است.' : 'Downloading School Lookbook 2025.',
                  'info'
                );
              }}
              className="gap-2 font-medium"
            >
              <Download className="w-4 h-4 text-zinc-600" />
              <span>{language === 'fa' ? 'دانلود بروشور افتخارات مدرسه (PDF)' : 'Download School Lookbook'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Pinterest Search & Category Filter Pills */}
      <div className="space-y-3">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-zinc-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={language === 'fa' ? 'جستجو در پین‌ها، المپیاد، آزمایشگاه، ورزش...' : 'Search pins, labs, honors, campus...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full ps-10 pe-4 py-2 text-xs rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-white shadow-2xs transition-all"
            />
          </div>

          <div className="text-xs text-zinc-500 self-end sm:self-center font-medium">
            {language === 'fa'
              ? `${filteredPins.length} جلوه و پین الهام‌بخش`
              : `${filteredPins.length} Inspiring Pins`}
          </div>
        </div>

        {/* Pinterest Filter Capsules */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none">
          {categories.map(cat => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 text-white shadow-sm scale-[1.02]'
                    : 'glass-pill text-zinc-700 hover:bg-white hover:text-zinc-950 hover:shadow-2xs'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-rose-400' : 'text-zinc-500'}`} />
                <span>{language === 'fa' ? cat.labelFa : cat.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Pinterest Masonry Grid of School Highlights */}
      <div className="pinterest-masonry">
        {filteredPins.map(pin => {
          const isLiked = !!likedPinIds[pin.id];
          const isSaved = !!savedPinIds[pin.id];

          return (
            <div
              key={pin.id}
              onClick={() => setActivePinDetails(pin)}
              className="pinterest-pin-item group relative overflow-hidden rounded-3xl glass-panel border border-white/80 hover:border-white shadow-[0_10px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.1)] transition-all duration-300 cursor-pointer bg-white/70"
            >
              {/* Media Container with Floating Pinterest Actions */}
              <div className="relative overflow-hidden bg-zinc-100">
                <img
                  src={pin.imageUrl}
                  alt={language === 'fa' ? pin.titleFa : pin.titleEn}
                  className={`w-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                    pin.aspectRatio === 'tall'
                      ? 'h-80 sm:h-96'
                      : pin.aspectRatio === 'square'
                      ? 'h-64 sm:h-72'
                      : 'h-52 sm:h-56'
                  }`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />

                {/* Dark Gradient Overlay for Readability on Hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Floating Pinterest Save & Like Quick Actions (Appears on Hover) */}
                <div className="absolute top-3 end-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                  <button
                    type="button"
                    onClick={e => handleToggleSave(pin, e)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-md backdrop-blur-md transition-transform active:scale-95 flex items-center gap-1 ${
                      isSaved
                        ? 'bg-zinc-900 text-white'
                        : 'bg-rose-600 hover:bg-rose-700 text-white'
                    }`}
                    title={isSaved ? 'ذخیره شده' : 'ذخیره در برد'}
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                    <span>{isSaved ? (language === 'fa' ? 'پین شد' : 'Saved') : (language === 'fa' ? 'ذخیره' : 'Save')}</span>
                  </button>
                </div>

                {/* Category Pill on Media */}
                <div className="absolute bottom-3 start-3 z-10">
                  <span className="glass-pill px-2.5 py-1 rounded-full text-[10px] font-semibold text-zinc-900 shadow-2xs backdrop-blur-md">
                    {language === 'fa' ? pin.categoryFa : pin.categoryEn}
                  </span>
                </div>

                {/* Heart Button floating at bottom end */}
                <div className="absolute bottom-3 end-3 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={e => handleToggleLike(pin.id, e)}
                    className={`p-2 rounded-full backdrop-blur-md transition-all active:scale-90 flex items-center gap-1 shadow-sm ${
                      isLiked
                        ? 'bg-rose-600 text-white'
                        : 'bg-white/80 hover:bg-white text-zinc-800'
                    }`}
                    title="پسندیدن"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="text-[10px] font-bold font-sans">{pin.likesCount}</span>
                  </button>
                </div>
              </div>

              {/* Pin Caption & Details */}
              <div className="p-4 space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 leading-snug group-hover:text-rose-600 transition-colors line-clamp-2">
                  {language === 'fa' ? pin.titleFa : pin.titleEn}
                </h3>

                <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2 font-normal">
                  {language === 'fa' ? pin.descriptionFa : pin.descriptionEn}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {pin.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] text-zinc-500 hover:text-zinc-800 bg-white/60 px-2 py-0.5 rounded-md border border-white/60 font-sans"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Author footer */}
                <div className="flex items-center justify-between pt-2 border-t border-white/60">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={pin.author.avatar}
                      alt={pin.author.nameFa}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover border border-white shadow-2xs"
                    />
                    <div className="truncate">
                      <p className="text-[11px] font-semibold text-zinc-900 truncate">
                        {language === 'fa' ? pin.author.nameFa : pin.author.nameEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                    <Eye className="w-3 h-3" />
                    <span>{pin.savesCount + pin.likesCount * 3}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Full Pin Details Modal */}
      {activePinDetails && (
        <Dialog open={!!activePinDetails} onOpenChange={open => !open && setActivePinDetails(null)}>
          <div
            id="pin-detail-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/40 backdrop-blur-md animate-in fade-in"
            onClick={() => setActivePinDetails(null)}
          >
            <div
              className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto glass-panel rounded-3xl border border-white/90 shadow-2xl p-6 sm:p-8 bg-white/90"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePinDetails(null)}
                className="absolute top-5 end-5 p-2 rounded-full glass-pill hover:bg-white text-zinc-500 hover:text-zinc-900 transition-colors z-20"
                title="بستن"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Image Section */}
                <div className="rounded-2xl overflow-hidden shadow-md border border-white/80 bg-zinc-100">
                  <img
                    src={activePinDetails.imageUrl}
                    alt={activePinDetails.titleFa}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-80 sm:h-[420px] object-cover"
                  />
                </div>

                {/* Content Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="glass-pill px-3 py-1 rounded-full text-xs font-semibold text-rose-600">
                      {language === 'fa' ? activePinDetails.categoryFa : activePinDetails.categoryEn}
                    </span>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="pinterest"
                        size="sm"
                        onClick={e => handleToggleSave(activePinDetails, e)}
                        className="gap-1.5"
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                        <span>{savedPinIds[activePinDetails.id] ? (language === 'fa' ? 'ذخیره شده' : 'Saved') : (language === 'fa' ? 'ذخیره در برد' : 'Save')}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={e => handleToggleLike(activePinDetails.id, e)}
                        className="gap-1.5"
                      >
                        <Heart className={`w-3.5 h-3.5 ${likedPinIds[activePinDetails.id] ? 'fill-rose-600 text-rose-600' : ''}`} />
                        <span>{activePinDetails.likesCount}</span>
                      </Button>
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight leading-snug">
                    {language === 'fa' ? activePinDetails.titleFa : activePinDetails.titleEn}
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-normal">
                    {language === 'fa' ? activePinDetails.descriptionFa : activePinDetails.descriptionEn}
                  </p>

                  {/* Author Spotlight */}
                  <div className="p-3.5 rounded-2xl glass-pill flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={activePinDetails.author.avatar}
                        alt={activePinDetails.author.nameFa}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-white shadow-xs"
                      />
                      <div>
                        <p className="text-xs font-bold text-zinc-900">
                          {language === 'fa' ? activePinDetails.author.nameFa : activePinDetails.author.nameEn}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {language === 'fa' ? activePinDetails.author.roleFa : activePinDetails.author.roleEn}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        showToast(
                          language === 'fa' ? 'لینک پین کپی شد' : 'Link Copied',
                          language === 'fa' ? 'لینک اشتراک‌گذاری در کلیپ‌بورد کپی شد.' : 'Pin link copied.',
                          'info'
                        );
                      }}
                      className="text-xs"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* Tags */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {language === 'fa' ? 'موضوعات مرتبط:' : 'Tags:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activePinDetails.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="glass-pill px-2.5 py-1 rounded-full text-xs text-zinc-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action banner inside modal */}
                  <div className="pt-4 border-t border-white/80 flex items-center justify-between gap-3">
                    <p className="text-xs text-zinc-500">
                      {language === 'fa' ? 'علاقه‌مند به حضور در این فضا هستید؟' : 'Interested in visiting this space?'}
                    </p>
                    <Button
                      type="button"
                      variant="pinterest"
                      size="sm"
                      onClick={() => {
                        setActivePinDetails(null);
                        setIsTourModalOpen(true);
                      }}
                    >
                      {language === 'fa' ? 'رزرو تور بازدید' : 'Book Campus Tour'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {/* 5. In-Person Campus Tour & Admissions Modal */}
      {isTourModalOpen && (
        <Dialog open={isTourModalOpen} onOpenChange={setIsTourModalOpen}>
          <div
            id="tour-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-zinc-950/40 backdrop-blur-md animate-in fade-in"
            onClick={() => setIsTourModalOpen(false)}
          >
            <div
              className="relative w-full max-w-lg glass-panel rounded-3xl border border-white/90 shadow-2xl p-6 sm:p-8 bg-white/95"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsTourModalOpen(false)}
                className="absolute top-5 end-5 p-2 rounded-full glass-pill hover:bg-white text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {!tourBooked ? (
                <form onSubmit={handleBookTourSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <Calendar className="w-3 h-3" />
                      <span>{language === 'fa' ? 'پذیرش و بازدید حضوری' : 'Admissions & Campus Tour'}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-zinc-900">
                      {language === 'fa' ? 'رزرو تور اختصاصی پردیس دانا' : 'Schedule a Private Campus Tour'}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {language === 'fa'
                        ? 'فرصتی عالی برای والدین و دانش‌آموزان جهت مشاهده آزمایشگاه‌ها، سالن‌های ورزشی و گفتگو با مدیران.'
                        : 'Explore STEM labs, sports facilities and meet faculty leaders in person.'}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        {language === 'fa' ? 'نام و نام‌خانوادگی ولی دانش‌آموز *' : 'Parent Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={language === 'fa' ? 'مثال: مهندس رضوانی' : 'e.g. John Doe'}
                        value={tourForm.parentName}
                        onChange={e => setTourForm({ ...tourForm, parentName: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          {language === 'fa' ? 'نام دانش‌آموز' : 'Student Name'}
                        </label>
                        <input
                          type="text"
                          placeholder={language === 'fa' ? 'مثال: علی رضوانی' : 'e.g. Ali'}
                          value={tourForm.studentName}
                          onChange={e => setTourForm({ ...tourForm, studentName: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          {language === 'fa' ? 'شماره تماس جهت هماهنگی *' : 'Phone Number *'}
                        </label>
                        <input
                          type="tel"
                          required
                          dir="ltr"
                          placeholder="0912..."
                          value={tourForm.phone}
                          onChange={e => setTourForm({ ...tourForm, phone: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500 text-left"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          {language === 'fa' ? 'پایه تحصیلی مورد نظر' : 'Grade Level'}
                        </label>
                        <select
                          value={tourForm.grade}
                          onChange={e => setTourForm({ ...tourForm, grade: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        >
                          <option value="هفتم">پایه هفتم (دوره اول)</option>
                          <option value="هشتم">پایه هشتم (دوره اول)</option>
                          <option value="نهم">پایه نهم (دوره اول)</option>
                          <option value="دهم ریاضی">دهم ریاضی و فیزیک</option>
                          <option value="دهم تجربی">دهم علوم تجربی</option>
                          <option value="دهم انسانی">دهم علوم انسانی</option>
                          <option value="یازدهم">پایه یازدهم</option>
                          <option value="دوازدهم">پایه دوازدهم (کنکور)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          {language === 'fa' ? 'بخش مورد علاقه جهت بازدید' : 'Primary Interest'}
                        </label>
                        <select
                          value={tourForm.interest}
                          onChange={e => setTourForm({ ...tourForm, interest: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        >
                          <option value="المپیاد و فناوری">المپیاد علمی و لابراتوار هوش مصنوعی</option>
                          <option value="ورزش و تندرستی">مجتمع ورزشی و امکانات تفریحی</option>
                          <option value="آتلیه هنر و زبان">استودیوی زبان و آتلیه هنر</option>
                          <option value="مشاوره کنکور">مشاوره اختصاصی و برنامه کنکور</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-2 border-t border-zinc-100">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsTourModalOpen(false)}
                    >
                      {language === 'fa' ? 'انصراف' : 'Cancel'}
                    </Button>
                    <Button
                      type="submit"
                      variant="pinterest"
                      size="sm"
                      className="gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{language === 'fa' ? 'ثبت نهایی درخواست تور' : 'Confirm Tour Booking'}</span>
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-zinc-900">
                      {language === 'fa' ? 'رزرو تور با موفقیت ثبت شد!' : 'Tour Confirmed!'}
                    </h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
                      {language === 'fa'
                        ? `مشاوران روابط عمومی مجتمع دانا ظرف ۲۴ ساعت آینده جهت تعیین دقیق ساعت با شماره ${tourForm.phone} تماس حاصل خواهند کرد.`
                        : `Our admissions officer will reach out to ${tourForm.phone} to finalize the exact appointment.`}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl glass-pill max-w-xs mx-auto text-start text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">{language === 'fa' ? 'ولی:' : 'Parent:'}</span>
                      <span className="font-semibold text-zinc-800">{tourForm.parentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">{language === 'fa' ? 'پایه:' : 'Grade:'}</span>
                      <span className="font-semibold text-zinc-800">{tourForm.grade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">{language === 'fa' ? 'کد رهگیری:' : 'Ref Code:'}</span>
                      <span className="font-mono font-bold text-rose-600">DNA-2026-T89</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="pinterest"
                    size="sm"
                    onClick={() => setIsTourModalOpen(false)}
                    className="w-full max-w-xs"
                  >
                    {language === 'fa' ? 'بسیار عالی، متشکرم' : 'Great, Done'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};
