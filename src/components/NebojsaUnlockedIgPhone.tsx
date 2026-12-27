import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Grid3X3,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  SquareUser,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { loadAllPageMusic, MusicSlotKey } from '../utils/musicStore';
import { getEffectiveMusicVolume, subscribeGlobalMusicVolume } from '../utils/volumeBus';
import { popAmbientPause, pushAmbientPause } from '../utils/movieAmbientMusic';
import { playMessagePopSound } from '../utils/sound';

const IG_AVATAR_SRC = '/assets/aistudio/IMG_4468_df74a7f6.png';
const IG_UNLOCKED_SRC = '/assets/aistudio/IMG_4474_e003d216.png';
const IG_POST_1_SRC = '/assets/aistudio/IMG_4472_b1610cf0.png';
const IG_POST_2_SRC = '/assets/aistudio/IMG_4473_76e88860.png';

// Real story photos for Highlight #1 (❤️‍🔥)
const HL1_SLIDE_1 = '/assets/aistudio/IMG_4475_76c3f3ad.png';
const HL1_SLIDE_2 = '/assets/aistudio/IMG_4476_d3c47459.png';
const HL1_SLIDE_3 = '/assets/aistudio/IMG_4477_743d0a51.png';

// Real story photos for Highlight #2 (🦈) — 13 photos
const HL2_SLIDE_1 = '/assets/aistudio/IMG_4479_53d92cd6.png';
const HL2_SLIDE_2 = '/assets/aistudio/IMG_4481_e4e3c5d4.png';
const HL2_SLIDE_3 = '/assets/aistudio/IMG_4480_2d29c416.png';
const HL2_SLIDE_4 = '/assets/aistudio/IMG_4478_3eaa678a.png';
const HL2_SLIDE_5 = '/assets/aistudio/IMG_4482_20ed3b91.png';
const HL2_SLIDE_6 = '/assets/aistudio/IMG_4483_3f084b6e.png';
const HL2_SLIDE_7 = '/assets/aistudio/IMG_4484_2a50ec02.png';
const HL2_SLIDE_8 = '/assets/aistudio/IMG_4485_1300d3e3.png';
const HL2_SLIDE_9 = '/assets/aistudio/IMG_4487_44407f5d.png';
const HL2_SLIDE_10 = '/assets/aistudio/IMG_4486_5196da46.png';
const HL2_SLIDE_11 = '/assets/aistudio/IMG_4489_25db7a11.png';
const HL2_SLIDE_12 = '/assets/aistudio/IMG_4488_a77915dd.png';
const HL2_SLIDE_13 = '/assets/aistudio/IMG_4490_ad92feca.png';

// Real story photos for Highlight #3 (💋) — 21 photos
const HL3_SLIDES = [
  '/assets/aistudio/IMG_4492_278b40ce.png',
  '/assets/aistudio/IMG_4495_9c9ba596.png',
  '/assets/aistudio/IMG_4510_007fed84.png',
  '/assets/aistudio/IMG_4500_1982a3da.png',
  '/assets/aistudio/IMG_4499_bc118e26.png',
  '/assets/aistudio/IMG_4501_862c4458.png',
  '/assets/aistudio/IMG_4502_d7e5beb2.png',
  '/assets/aistudio/IMG_4503_7cb7c9ad.png',
  '/assets/aistudio/IMG_4504_4173417e.png',
  '/assets/aistudio/IMG_4506_18b11620.png',
  '/assets/aistudio/IMG_4505_bd522c38.png',
  '/assets/aistudio/IMG_4494_36c4dd00.png',
  '/assets/aistudio/IMG_4511_e7ec102f.png',
  '/assets/aistudio/IMG_4513_36f6eaa4.png',
  '/assets/aistudio/IMG_4491_c8348e55.png',
  '/assets/aistudio/IMG_4496_e3fb76a7.png',
  '/assets/aistudio/IMG_4497_d06a2d21.png',
  '/assets/aistudio/IMG_4507_12dad91e.png',
  '/assets/aistudio/IMG_4508_6bd29d38.png',
  '/assets/aistudio/IMG_4512_44b5bec7.png',
  '/assets/aistudio/IMG_4498_82ea9dac.png',
];

// Real story photos for Highlight #4 (🤧) — 5 photos in exact requested order:
// 4515, 4516, 4514, 4518, 4517
const HL4_SLIDES = [
  '/assets/aistudio/IMG_4515_e75f9275.png',
  '/assets/aistudio/IMG_4516_005cbb2d.png',
  '/assets/aistudio/IMG_4514_b538914a.png',
  '/assets/aistudio/IMG_4518_5721b9db.png',
  '/assets/aistudio/IMG_4517_6cf84793.png',
];

const QUICK_EMOJIS = ['😂', '😍', '🔥', '👏', '🥹', '❤️'] as const;

interface StorySlideDef {
  id: string;
  imageSrc?: string;
  viewBox?: string;
  preserveAspect?: 'xMidYMid slice' | 'xMidYMid meet';
  note?: string;
  bg: string;
}

interface HighlightDef {
  id: string;
  slotKey: MusicSlotKey;
  emoji: string;
  title: string;
  // Exact pixel-measured inner photo circles from IMG_4474 (1170x2532, 16-bit PNG)
  // Excludes grey outer ring and dark gap so photos fill cleanly edge-to-edge
  coverViewBox: string;
  slides: StorySlideDef[];
}

const HIGHLIGHTS: HighlightDef[] = [
  {
    id: 'h1',
    slotKey: 'STORY_1',
    emoji: '❤️‍🔥',
    title: '❤️‍🔥',
    coverViewBox: '52 1089 149 149',
    slides: [
      {
        id: 'h1-1',
        imageSrc: HL1_SLIDE_1,
        viewBox: '0 300 1170 1915',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h1-2',
        imageSrc: HL1_SLIDE_2,
        viewBox: '0 650 1170 930',
        preserveAspect: 'xMidYMid meet',
        bg: 'from-[#0F1117] via-[#13151B] to-[#090A0F]',
      },
      {
        id: 'h1-3',
        imageSrc: HL1_SLIDE_3,
        viewBox: '0 205 1170 2010',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
    ],
  },
  {
    id: 'h2',
    slotKey: 'STORY_2',
    emoji: '🦈',
    title: '🦈',
    coverViewBox: '298 1089 149 149',
    slides: [
      {
        id: 'h2-1',
        imageSrc: HL2_SLIDE_1,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-2',
        imageSrc: HL2_SLIDE_2,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-3',
        imageSrc: HL2_SLIDE_3,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-4',
        imageSrc: HL2_SLIDE_4,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid meet',
        bg: 'from-[#161922] via-[#0F1219] to-[#080A0F]',
      },
      {
        id: 'h2-5',
        imageSrc: HL2_SLIDE_5,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-6',
        imageSrc: HL2_SLIDE_6,
        viewBox: '0 153 1170 2067',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-7',
        imageSrc: HL2_SLIDE_7,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-8',
        imageSrc: HL2_SLIDE_8,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-9',
        imageSrc: HL2_SLIDE_9,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-10',
        imageSrc: HL2_SLIDE_10,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-11',
        imageSrc: HL2_SLIDE_11,
        viewBox: '0 448 1170 1510',
        preserveAspect: 'xMidYMid meet',
        bg: 'from-[#0A4362] via-[#1B4A4A] to-[#416528]',
      },
      {
        id: 'h2-12',
        imageSrc: HL2_SLIDE_12,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid slice',
        bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
      },
      {
        id: 'h2-13',
        imageSrc: HL2_SLIDE_13,
        viewBox: '0 142 1170 2078',
        preserveAspect: 'xMidYMid meet',
        bg: 'from-[#0E1A2C] via-[#0B1220] to-[#070B12]',
      },
    ],
  },
  {
    id: 'h3',
    slotKey: 'STORY_3',
    emoji: '💋',
    title: '💋',
    coverViewBox: '544 1089 149 149',
    slides: HL3_SLIDES.map((src, idx) => ({
      id: `h3-${idx + 1}`,
      imageSrc: src,
      viewBox: '0 142 1170 2078',
      preserveAspect: 'xMidYMid slice' as const,
      bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
    })),
  },
  {
    id: 'h4',
    slotKey: 'STORY_4',
    emoji: '🤧',
    title: '🤧',
    coverViewBox: '790 1089 149 149',
    slides: HL4_SLIDES.map((src, idx) => ({
      id: `h4-${idx + 1}`,
      imageSrc: src,
      viewBox: '0 142 1170 2078',
      preserveAspect: 'xMidYMid slice' as const,
      bg: 'from-[#0E1117] via-[#0B0F14] to-[#080A0F]',
    })),
  },
];

interface PostDef {
  id: string;
  src: string;
  // Exact pixel-measured photo bounds (excludes screenshot's own header & avatar row!)
  viewBox: string;
  likes: number;
  comments: number;
  likedByText: string;
  caption?: string;
  dateText: string;
}

const POSTS: PostDef[] = [
  {
    id: 'p1',
    src: IG_POST_1_SRC,
    viewBox: '0 465 1170 1169',
    likes: 190,
    comments: 14,
    likedByText: 'andjela.kanjevac i drugi',
    dateText: '22. svibnja 2024.',
  },
  {
    id: 'p2',
    src: IG_POST_2_SRC,
    viewBox: '0 470 1170 1164',
    likes: 161,
    comments: 18,
    likedByText: 'andjela.kanjevac i drugi',
    caption: '🏆😅',
    dateText: '23. ožujka 2024.',
  },
];

interface EmojiDrop {
  id: number;
  emoji: string;
  leftPct: number;
  sizePx: number;
  driftPx: number;
  rotDeg: number;
  durSec: number;
  delaySec: number;
}

function createEmojiRain(emoji: string, seed: number): EmojiDrop[] {
  return Array.from({ length: 22 }, (_, i) => {
    const pseudo = Math.sin((seed + 1) * 91.7 + i * 37.3) * 10000;
    const rand = pseudo - Math.floor(pseudo);
    const rand2 = Math.abs(Math.cos(i * 19.1 + seed * 7.3));
    return {
      id: seed * 100 + i,
      emoji,
      leftPct: 4 + rand * 88,
      sizePx: 20 + Math.round(rand2 * 22),
      driftPx: Math.round((rand - 0.5) * 70),
      rotDeg: Math.round((rand2 - 0.5) * 60),
      durSec: 1.55 + rand2 * 1.15,
      delaySec: rand * 0.45,
    };
  });
}

function IgProfileAvatar({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full overflow-hidden shrink-0 bg-[#0A192F] ring-1 ring-white/15`}
    >
      <svg
        viewBox="51 327 250 250"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-label="tomicnebojsa4"
      >
        <image href={IG_AVATAR_SRC} width="1170" height="2532" />
      </svg>
    </div>
  );
}

interface PostCommentItem {
  id: string;
  author: string;
  text: string;
}

interface DmMessageItem {
  id: string;
  from: 'me' | 'him';
  text: string;
  time: string;
}

export function NebojsaUnlockedIgPhone({
  onBackToCar,
  onExitPhone,
  playerName,
}: {
  onBackToCar?: () => void;
  onExitPhone?: () => void;
  playerName?: string;
}) {
  const authorLabel = playerName?.trim() || 'ti';
  const [selectedPost, setSelectedPost] = useState<PostDef | null>(null);
  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>({});
  const [postComments, setPostComments] = useState<Record<string, PostCommentItem[]>>({});
  const [commentDraft, setCommentDraft] = useState('');
  const commentInputRef = useRef<HTMLInputElement | null>(null);

  const [showDmView, setShowDmView] = useState(false);
  const [dmMessages, setDmMessages] = useState<DmMessageItem[]>([]);
  const [dmDraft, setDmDraft] = useState('');
  const dmEndRef = useRef<HTMLDivElement | null>(null);

  const [activeHighlightIdx, setActiveHighlightIdx] = useState<number | null>(null);
  const [viewedHighlightIds, setViewedHighlightIds] = useState<Record<string, boolean>>({});
  const [slideIdx, setSlideIdx] = useState(0);
  const [likedSlides, setLikedSlides] = useState<Record<string, boolean>>({});
  const [replyText, setReplyText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyToast, setReplyToast] = useState<string | null>(null);
  const [emojiRain, setEmojiRain] = useState<EmojiDrop[]>([]);
  const rainSeedRef = useRef(1);
  const rainClearTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [storyAudioMap, setStoryAudioMap] = useState<
    Partial<Record<MusicSlotKey, { url: string; startSeconds: number; fileName: string }>>
  >({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load any custom per-story audio tracks uploaded via Creator Menu (Ključić)
  useEffect(() => {
    let alive = true;
    const urls: string[] = [];
    loadAllPageMusic()
      .then((all) => {
        if (!alive) return;
        const map: Partial<
          Record<MusicSlotKey, { url: string; startSeconds: number; fileName: string }>
        > = {};
        (['STORY_1', 'STORY_2', 'STORY_3', 'STORY_4'] as MusicSlotKey[]).forEach((key) => {
          const item = all[key];
          if (item?.blob) {
            const url = URL.createObjectURL(item.blob);
            urls.push(url);
            map[key] = { url, startSeconds: item.startSeconds ?? 0, fileName: item.fileName };
          }
        });
        setStoryAudioMap(map);
      })
      .catch(() => {});

    return () => {
      alive = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (rainClearTimerRef.current) window.clearTimeout(rainClearTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Play/stop uploaded sound when a highlight story opens or changes
  useEffect(() => {
    if (activeHighlightIdx === null) {
      popAmbientPause('ig_story_audio');
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }
    const hl = HIGHLIGHTS[activeHighlightIdx];
    const track = hl ? storyAudioMap[hl.slotKey] : undefined;
    if (!track) {
      popAmbientPause('ig_story_audio');
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }
    pushAmbientPause('ig_story_audio');
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    audio.src = track.url;
    audio.volume = getEffectiveMusicVolume();
    const startAndPlay = () => {
      const maxSeek =
        Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration - 0.5 : Infinity;
      audio.currentTime = Math.min(track.startSeconds, maxSeek);
      audio.play().catch(() => {});
    };
    if (audio.readyState >= 1) {
      startAndPlay();
    } else {
      audio.onloadedmetadata = startAndPlay;
      audio.load();
    }
    return () => {
      audio.pause();
      popAmbientPause('ig_story_audio');
    };
  }, [activeHighlightIdx, storyAudioMap]);

  // Keep Instagram story audio synced live with the bottom volume key
  useEffect(() => {
    return subscribeGlobalMusicVolume((eff) => {
      if (audioRef.current) {
        audioRef.current.volume = eff;
      }
    });
  }, []);

  const activeHighlight =
    activeHighlightIdx !== null ? HIGHLIGHTS[activeHighlightIdx] : null;
  const activeSlide = activeHighlight ? activeHighlight.slides[slideIdx] : null;
  const activeTrackMeta = activeHighlight ? storyAudioMap[activeHighlight.slotKey] : undefined;
  const activeSlideKey = activeSlide?.id ?? '';
  const isSlideLiked = Boolean(likedSlides[activeSlideKey]);

  const viewedCount = HIGHLIGHTS.filter((h) => viewedHighlightIds[h.id]).length;
  const allHighlightsViewed = viewedCount === HIGHLIGHTS.length;

  function markHighlightViewed(idx: number) {
    const hl = HIGHLIGHTS[idx];
    if (!hl) return;
    setViewedHighlightIds((prev) => (prev[hl.id] ? prev : { ...prev, [hl.id]: true }));
  }

  function openHighlight(idx: number) {
    markHighlightViewed(idx);
    setActiveHighlightIdx(idx);
    setSlideIdx(0);
    setShowEmojiPicker(false);
    setReplyText('');
  }

  function triggerEmojiRain(emoji: string, toastMessage?: string) {
    rainSeedRef.current += 1;
    setEmojiRain(createEmojiRain(emoji, rainSeedRef.current));
    if (rainClearTimerRef.current) window.clearTimeout(rainClearTimerRef.current);
    rainClearTimerRef.current = window.setTimeout(() => {
      setEmojiRain([]);
    }, 3200);

    if (toastMessage) {
      setReplyToast(toastMessage);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setReplyToast(null), 2200);
    }
  }

  function handleStoryTap(e: React.MouseEvent<HTMLDivElement>) {
    if (!activeHighlight || activeHighlightIdx === null) return;
    if (showEmojiPicker) {
      setShowEmojiPicker(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const goPrev = clickX < rect.width * 0.3;

    if (goPrev) {
      if (slideIdx > 0) {
        setSlideIdx((s) => s - 1);
      } else if (activeHighlightIdx > 0) {
        const prevIdx = activeHighlightIdx - 1;
        markHighlightViewed(prevIdx);
        setActiveHighlightIdx(prevIdx);
        setSlideIdx(HIGHLIGHTS[prevIdx].slides.length - 1);
      }
      return;
    }

    // Advance ONLY on manual mouse click!
    if (slideIdx < activeHighlight.slides.length - 1) {
      setSlideIdx((s) => s + 1);
    } else if (activeHighlightIdx < HIGHLIGHTS.length - 1) {
      const nextIdx = activeHighlightIdx + 1;
      markHighlightViewed(nextIdx);
      setActiveHighlightIdx(nextIdx);
      setSlideIdx(0);
    } else {
      setActiveHighlightIdx(null);
      setSlideIdx(0);
    }
  }

  function handleHeartReaction(e: React.MouseEvent) {
    e.stopPropagation();
    if (!activeSlideKey) return;
    const nextLiked = !likedSlides[activeSlideKey];
    setLikedSlides((prev) => ({ ...prev, [activeSlideKey]: nextLiked }));
    if (nextLiked) {
      triggerEmojiRain('❤️', 'Svidelo ti se ❤️');
    }
  }

  function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setReplyText('');
    setShowEmojiPicker(false);
    playMessagePopSound(true);
    setReplyToast(`Poslato: "${trimmed}"`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setReplyToast(null), 2600);
  }

  useEffect(() => {
    if (showDmView) {
      dmEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [dmMessages, showDmView]);

  function toggleLike(id: string) {
    setLikedPostIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPost) return;
    const trimmed = commentDraft.trim();
    if (!trimmed) return;
    const newComment: PostCommentItem = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: authorLabel,
      text: trimmed,
    };
    setPostComments((prev) => ({
      ...prev,
      [selectedPost.id]: [...(prev[selectedPost.id] ?? []), newComment],
    }));
    playMessagePopSound(true);
    setCommentDraft('');
  }

  function handleSendDm(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = dmDraft.trim();
    if (!trimmed) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setDmMessages((prev) => [
      ...prev,
      {
        id: `dm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        from: 'me',
        text: trimmed,
        time: `${hh}:${mm}`,
      },
    ]);
    playMessagePopSound(true);
    setDmDraft('');
  }

  return (
    <div className="movie-phone-enter relative">
      {/* Pink-cased iPhone side buttons */}
      <span className="absolute -left-[4px] top-[128px] w-[5px] h-7 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
      <span className="absolute -left-[4px] top-[168px] w-[5px] h-11 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
      <span className="absolute -left-[4px] top-[222px] w-[5px] h-11 rounded-l-md bg-[#F472B6] border border-[#BE185D]/50" />
      <span className="absolute -right-[4px] top-[178px] w-[5px] h-14 rounded-r-md bg-[#F472B6] border border-[#BE185D]/50" />

      <div className="relative w-[318px] sm:w-[360px] h-[640px] sm:h-[700px] max-h-[89vh] rounded-[50px] p-[9px] bg-gradient-to-br from-[#FBCFE8] via-[#F472B6] to-[#DB2777] shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_48px_rgba(244,114,182,0.38),inset_0_2px_6px_rgba(255,255,255,0.65)]">
        <div className="w-full h-full rounded-[41px] p-[5px] bg-[#090B10] shadow-inner">
          <div className="relative w-full h-full rounded-[36px] overflow-hidden flex flex-col bg-[#0B0F14] text-white">
            {/* Falling emoji sticker rain overlay across entire phone screen */}
            {emojiRain.length > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-50 overflow-hidden"
              >
                {emojiRain.map((drop) => (
                  <span
                    key={drop.id}
                    className="story-emoji-fall absolute -top-8 select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                    style={
                      {
                        left: `${drop.leftPct}%`,
                        fontSize: `${drop.sizePx}px`,
                        '--sf-drift': `${drop.driftPx}px`,
                        '--sf-rot': `${drop.rotDeg}deg`,
                        '--sf-dur': `${drop.durSec}s`,
                        '--sf-delay': `${drop.delaySec}s`,
                      } as React.CSSProperties
                    }
                  >
                    {drop.emoji}
                  </span>
                ))}
              </div>
            )}

            {/* Status bar */}
            <div className="relative z-20 flex items-center justify-between px-5 pt-3.5 text-[11px] font-bold text-white/95 shrink-0">
              <span>20:32</span>
              <div className="w-22 h-6 rounded-full bg-black border border-white/10 shadow-inner" />
              <div className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">72%</span>
              </div>
            </div>

            {/* FULL-SCREEN INTERACTIVE STORY VIEWER (click advances manually + reply + heart + falling emoji reactions!) */}
            {activeHighlight && activeSlide && (
              <div
                onClick={handleStoryTap}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target instanceof HTMLInputElement) return;
                  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
                    if (slideIdx < activeHighlight.slides.length - 1) {
                      setSlideIdx((s) => s + 1);
                    } else if (activeHighlightIdx !== null && activeHighlightIdx < HIGHLIGHTS.length - 1) {
                      setActiveHighlightIdx(activeHighlightIdx + 1);
                      setSlideIdx(0);
                    } else {
                      setActiveHighlightIdx(null);
                    }
                  } else if (e.key === 'Escape') {
                    setActiveHighlightIdx(null);
                  }
                }}
                aria-label="Istaknuti stori — klikni za sledeći"
                className={`absolute inset-0 z-40 bg-gradient-to-b ${activeSlide.bg} flex flex-col justify-between pt-12 pb-4 cursor-pointer select-none`}
              >
                {/* Top progress bar & header */}
                <div className="relative z-20 px-3.5 space-y-2.5 bg-gradient-to-b from-black/65 via-black/35 to-transparent pb-3 -mt-12 pt-12">
                  <div
                    className={`flex ${
                      activeHighlight.slides.length > 14
                        ? 'gap-[2px]'
                        : activeHighlight.slides.length > 6
                          ? 'gap-1'
                          : 'gap-1.5'
                    }`}
                  >
                    {activeHighlight.slides.map((sl, i) => (
                      <div key={sl.id} className="flex-1 h-[2.5px] rounded-full bg-white/30 overflow-hidden">
                        <div
                          className={`h-full bg-white transition-all duration-200 ${
                            i <= slideIdx ? 'w-full' : 'w-0'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-white/40 shrink-0">
                        <svg
                          viewBox={activeHighlight.coverViewBox}
                          preserveAspectRatio="xMidYMid slice"
                          className="w-full h-full block"
                        >
                          <image href={IG_UNLOCKED_SRC} width="1170" height="2532" />
                        </svg>
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-[12.5px] font-bold text-white leading-tight truncate drop-shadow">
                          {activeHighlight.emoji} · tomicnebojsa4
                        </div>
                        {activeTrackMeta && (
                          <div className="flex items-center gap-1 text-[10px] text-[#FDE047] truncate">
                            <Volume2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">{activeTrackMeta.fileName}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHighlightIdx(null);
                      }}
                      aria-label="Zatvori stori"
                      className="p-1.5 rounded-full bg-black/45 hover:bg-black/70 text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Story media area (REAL cropped screenshots for Highlight #1!) */}
                <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
                  {activeSlide.imageSrc && activeSlide.viewBox ? (
                    <svg
                      viewBox={activeSlide.viewBox}
                      preserveAspectRatio={activeSlide.preserveAspect ?? 'xMidYMid slice'}
                      className="w-full h-full block"
                      aria-label={`Stori ${slideIdx + 1}`}
                    >
                      <image href={activeSlide.imageSrc} width="1170" height="2532" />
                    </svg>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-4 px-6 text-center">
                      <div className="w-44 h-44 rounded-full overflow-hidden border-2 border-white/20 shadow-2xl">
                        <svg
                          viewBox={activeHighlight.coverViewBox}
                          preserveAspectRatio="xMidYMid slice"
                          className="w-full h-full block"
                        >
                          <image href={IG_UNLOCKED_SRC} width="1170" height="2532" />
                        </svg>
                      </div>
                      <div className="text-4xl">{activeHighlight.emoji}</div>
                      <p className="text-xs font-semibold text-white/80">{activeSlide.note}</p>
                    </div>
                  )}
                </div>

                {/* Sent reply / reaction toast */}
                {replyToast && (
                  <div className="relative z-30 mx-auto mb-2 px-3.5 py-1.5 rounded-full bg-black/75 border border-white/20 text-[11px] font-bold text-white shadow-lg movie-msg-in pointer-events-none">
                    {replyToast}
                  </div>
                )}

                {/* Bottom IG Story interaction bar (Reply + Emoji reactions + Heart bottom-right) */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative z-30 px-3 pt-4 pb-1 bg-gradient-to-t from-black/85 via-black/45 to-transparent space-y-2.5"
                >
                  {/* Quick emoji reaction row */}
                  {showEmojiPicker && (
                    <div className="flex items-center justify-around py-2 px-2 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 movie-msg-in">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowEmojiPicker(false);
                            triggerEmojiRain(em, `Reagovala si sa ${em}`);
                          }}
                          className="text-2xl hover:scale-125 active:scale-95 transition-transform cursor-pointer leading-none"
                          aria-label={`Reaguj sa ${em}`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <form onSubmit={handleSendReply} className="flex-1 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={replyText}
                        onFocus={() => setShowEmojiPicker(true)}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Pošalji poruku..."
                        className="flex-1 min-w-0 h-9 px-3.5 rounded-full bg-black/40 border border-white/40 text-[12px] text-white placeholder:text-white/70 focus:outline-none focus:border-white backdrop-blur-sm"
                      />
                      {replyText.trim() && (
                        <button
                          type="submit"
                          aria-label="Pošalji odgovor"
                          className="w-9 h-9 rounded-full bg-[#4A5DF9] flex items-center justify-center text-white shrink-0 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      )}
                    </form>

                    {/* Quick reaction picker toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowEmojiPicker((v) => !v);
                      }}
                      aria-label="Izaberi emoji reakciju"
                      className="w-9 h-9 rounded-full bg-black/40 border border-white/30 flex items-center justify-center text-base hover:bg-black/60 shrink-0 cursor-pointer"
                    >
                      😍
                    </button>

                    {/* Heart button bottom-right */}
                    <button
                      type="button"
                      onClick={handleHeartReaction}
                      aria-label="Lajkuj stori"
                      className="w-9 h-9 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-transform shrink-0 cursor-pointer"
                    >
                      <Heart
                        className={`w-6 h-6 transition-colors ${
                          isSlideLiked
                            ? 'text-[#EF4444] fill-[#EF4444] drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]'
                            : 'text-white drop-shadow'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="text-center text-[10px] font-medium text-white/60">
                    Klikni na sliku za sledeći stori ({slideIdx + 1}/{activeHighlight.slides.length})
                  </div>
                </div>
              </div>
            )}

            {/* FULL-SCREEN POST VIEW — Single clean header + free-text comments */}
            {selectedPost && !activeHighlight && (
              <div className="absolute inset-0 z-30 bg-[#0B0F14] flex flex-col pt-12">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPost(null);
                        setCommentDraft('');
                      }}
                      aria-label="Nazad na profil"
                      className="p-1 -ml-1.5 rounded-full hover:bg-white/10 text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <IgProfileAvatar className="w-8 h-8" />
                    <span className="text-[13.5px] font-bold">tomicnebojsa4</span>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-white/80" />
                </div>

                <div className="flex-1 overflow-y-auto text-left">
                  {/* Cropped cleanly to 1170x1169 — ZERO screenshot header or duplicate avatar! */}
                  <div className="w-full aspect-square bg-black overflow-hidden shrink-0">
                    <svg
                      viewBox={selectedPost.viewBox}
                      preserveAspectRatio="xMidYMid slice"
                      className="w-full h-full block"
                    >
                      <image href={selectedPost.src} width="1170" height="2532" />
                    </svg>
                  </div>

                  <div className="px-4 pt-3 pb-4 space-y-2">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleLike(selectedPost.id)}
                        className="flex items-center gap-1.5 text-[13px] font-bold cursor-pointer"
                      >
                        <Heart
                          className={`w-5 h-5 transition-colors ${
                            likedPostIds[selectedPost.id]
                              ? 'text-[#EF4444] fill-[#EF4444]'
                              : 'text-white'
                          }`}
                        />
                        {selectedPost.likes + (likedPostIds[selectedPost.id] ? 1 : 0)}
                      </button>
                      <button
                        type="button"
                        onClick={() => commentInputRef.current?.focus()}
                        className="flex items-center gap-1.5 text-[13px] font-bold text-white cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5" />
                        {selectedPost.comments + (postComments[selectedPost.id]?.length ?? 0)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPost(null);
                          setShowDmView(true);
                        }}
                        aria-label="Pošalji poruku"
                        className="text-white hover:text-white/80 cursor-pointer"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="text-[12px] text-white/95 leading-snug">
                      <span className="font-bold">{selectedPost.likedByText}</span> kažu da im se sviđa
                    </div>
                    {selectedPost.caption && (
                      <div className="text-[12.5px] leading-snug">
                        <span className="font-bold mr-1.5">tomicnebojsa4</span>
                        <span>{selectedPost.caption}</span>
                      </div>
                    )}
                    <div className="text-[10.5px] text-[#9CA3AF]">{selectedPost.dateText}</div>

                    {/* Player's submitted comments */}
                    {(postComments[selectedPost.id]?.length ?? 0) > 0 && (
                      <div className="pt-2 border-t border-white/10 space-y-1.5">
                        {postComments[selectedPost.id].map((c) => (
                          <div key={c.id} className="text-[12px] leading-snug movie-msg-in">
                            <span className="font-bold text-white mr-1.5">{c.author}</span>
                            <span className="text-white/90 break-words">{c.text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Sticky bottom free-text comment composer */}
                <form
                  onSubmit={handleAddComment}
                  className="shrink-0 flex items-center gap-2 px-3 py-2.5 pb-6 border-t border-white/10 bg-[#0B0F14]"
                >
                  <input
                    ref={commentInputRef}
                    type="text"
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Dodaj komentar..."
                    className="flex-1 min-w-0 h-9 px-3.5 rounded-full bg-[#1C212C] border border-white/15 text-[12px] text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#4A5DF9]"
                  />
                  <button
                    type="submit"
                    disabled={!commentDraft.trim()}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-bold transition-colors ${
                      commentDraft.trim()
                        ? 'text-[#70A4FF] hover:text-white cursor-pointer'
                        : 'text-[#6B7280] cursor-default'
                    }`}
                  >
                    Objavi
                  </button>
                </form>
              </div>
            )}

            {/* INTERACTIVE DM CHAT VIEW (opens from "Poruka" button) */}
            {showDmView && !activeHighlight && !selectedPost && (
              <div className="absolute inset-0 z-30 bg-[#0B0F14] flex flex-col pt-12">
                {/* Header */}
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setShowDmView(false)}
                      aria-label="Nazad na profil"
                      className="p-1 -ml-1 rounded-full hover:bg-white/10 text-white cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <IgProfileAvatar className="w-8 h-8" />
                    <div className="min-w-0 text-left">
                      <div className="text-[13px] font-bold leading-tight truncate">
                        Nebojsa Tomic
                      </div>
                      <div className="text-[10.5px] text-[#9CA3AF] leading-tight truncate">
                        tomicnebojsa4
                      </div>
                    </div>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-white/80 shrink-0" />
                </div>

                {/* Scrollable chat thread */}
                <div className="flex-1 overflow-y-auto px-3.5 py-4 flex flex-col gap-2.5">
                  <div className="flex flex-col items-center text-center gap-1.5 pb-4 mb-2 border-b border-white/5">
                    <IgProfileAvatar className="w-16 h-16" />
                    <div className="text-[14px] font-bold mt-1">Nebojsa Tomic</div>
                    <div className="text-[11px] text-[#9CA3AF]">tomicnebojsa4 · Instagram</div>
                    <div className="text-[10.5px] text-[#6B7280]">355 pratitelja · 2 objave</div>
                  </div>

                  {dmMessages.length === 0 ? (
                    <div className="text-center text-[11.5px] text-[#9CA3AF] my-auto px-4">
                      Napiši poruku Nebojši...
                    </div>
                  ) : (
                    dmMessages.map((msg) => (
                      <div key={msg.id} className="flex flex-col items-end gap-0.5 movie-msg-in">
                        <div className="max-w-[78%] px-3.5 py-2 rounded-[18px] rounded-br-[4px] bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-[12.5px] leading-snug text-white text-left break-words shadow">
                          {msg.text}
                        </div>
                        <span className="text-[9.5px] text-[#6B7280] pr-1">{msg.time}</span>
                      </div>
                    ))
                  )}
                  <div ref={dmEndRef} />
                </div>

                {/* Message input bar */}
                <form
                  onSubmit={handleSendDm}
                  className="shrink-0 flex items-center gap-2 px-3 py-2.5 pb-6 border-t border-white/10 bg-[#0B0F14]"
                >
                  <input
                    type="text"
                    value={dmDraft}
                    onChange={(e) => setDmDraft(e.target.value)}
                    placeholder="Poruka..."
                    className="flex-1 min-w-0 h-9 px-4 rounded-full bg-[#1C212C] border border-white/15 text-[12.5px] text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#6366F1]"
                  />
                  <button
                    type="submit"
                    disabled={!dmDraft.trim()}
                    aria-label="Pošalji poruku"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      dmDraft.trim()
                        ? 'bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white cursor-pointer'
                        : 'bg-[#262B35] text-[#6B7280] cursor-default'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* UNLOCKED INSTAGRAM PROFILE (exact match to IMG_4474 + 2 real posts!) */}
            <div className="flex-1 overflow-y-auto pb-4 text-left">
              {/* Top bar */}
              <div className="flex items-center justify-between px-4 py-2.5">
                <button
                  type="button"
                  onClick={onBackToCar}
                  aria-label="Nazad"
                  className="p-0.5 -ml-1 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6 stroke-[2.2]" />
                </button>
                <span className="text-[15px] font-bold tracking-tight">tomicnebojsa4</span>
                <MoreHorizontal className="w-5 h-5 text-white" />
              </div>

              {/* Avatar + Name + Stats */}
              <div className="flex items-center gap-4 px-4 pt-1">
                <IgProfileAvatar className="w-[74px] h-[74px]" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-bold leading-tight mb-2">
                    Nebojsa Tomic
                  </div>
                  <div className="grid grid-cols-3 text-left gap-1">
                    <div>
                      <div className="text-[14.5px] font-bold leading-tight">2</div>
                      <div className="text-[10.5px] text-[#D1D5DB]">objave</div>
                    </div>
                    <div>
                      <div className="text-[14.5px] font-bold leading-tight">355</div>
                      <div className="text-[10.5px] text-[#D1D5DB]">pratitelja</div>
                    </div>
                    <div>
                      <div className="text-[14.5px] font-bold leading-tight">371</div>
                      <div className="text-[10.5px] text-[#D1D5DB]">pratim</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="mt-2.5 px-4 space-y-0.5 text-[12px] leading-snug">
                <div>愛|平和| 信頼</div>
                <div>
                  8 <span className="text-[#70A4FF] font-medium">@susica_1929</span>
                </div>
              </div>

              {/* Following / Message buttons */}
              <div className="px-4 mt-3 grid grid-cols-2 gap-2">
                <div className="py-1.5 rounded-[8px] bg-[#262B35] text-center text-[12.5px] font-semibold">
                  Praćenje
                </div>
                <button
                  type="button"
                  onClick={() => setShowDmView(true)}
                  className="py-1.5 rounded-[8px] bg-[#262B35] hover:bg-[#323846] active:scale-[0.98] transition text-center text-[12.5px] font-semibold text-white cursor-pointer"
                >
                  Poruka
                </button>
              </div>

              {/* 4 CLICKABLE HIGHLIGHTS (pixel-accurate inner circles from IMG_4474!) */}
              <div className="mt-4 px-3">
                <div className="grid grid-cols-4 gap-2 text-center">
                  {HIGHLIGHTS.map((hl, idx) => {
                    const hasSound = Boolean(storyAudioMap[hl.slotKey]);
                    const isViewed = Boolean(viewedHighlightIds[hl.id]);
                    return (
                      <button
                        key={hl.id}
                        type="button"
                        onClick={() => openHighlight(idx)}
                        className="flex flex-col items-center gap-1 cursor-pointer group"
                      >
                        <div
                          className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-[1.5px] group-hover:scale-105 transition-transform ${
                            isViewed
                              ? 'bg-[#3A404D]'
                              : 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]'
                          }`}
                        >
                          <div className="w-full h-full rounded-full overflow-hidden border-[2px] border-[#0B0F14] bg-[#0B0F14]">
                            <svg
                              viewBox={hl.coverViewBox}
                              preserveAspectRatio="xMidYMid slice"
                              className="w-full h-full block"
                            >
                              <image href={IG_UNLOCKED_SRC} width="1170" height="2532" />
                            </svg>
                          </div>
                          {hasSound && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#4A5DF9] border border-[#0B0F14] flex items-center justify-center">
                              <Volume2 className="w-2.5 h-2.5 text-white" />
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] leading-none">{hl.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tabs */}
              <div className="mt-4 grid grid-cols-3 border-b border-white/10">
                <div className="flex items-center justify-center py-2.5 border-b-[1.5px] border-white">
                  <Grid3X3 className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center justify-center py-2.5">
                  <Repeat2 className="w-5 h-5 text-[#6B7280]" />
                </div>
                <div className="flex items-center justify-center py-2.5">
                  <SquareUser className="w-5 h-5 text-[#6B7280]" />
                </div>
              </div>

              {/* 2 REAL POSTS GRID (cleanly cropped square photos!) */}
              <div className="grid grid-cols-3 gap-[2px] pt-[2px]">
                {POSTS.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="relative aspect-square bg-black overflow-hidden cursor-pointer group"
                    aria-label={`Otvori objavu (${post.dateText})`}
                  >
                    <svg
                      viewBox={post.viewBox}
                      preserveAspectRatio="xMidYMid slice"
                      className="w-full h-full block group-hover:scale-105 transition-transform duration-200"
                    >
                      <image href={post.src} width="1170" height="2532" />
                    </svg>
                  </button>
                ))}
              </div>
              <div className="mt-4 px-4 text-center text-[11px] font-semibold text-[#9CA3AF]">
                {allHighlightsViewed
                  ? 'Pogledala si sve istaknute storije!'
                  : `Pogledani istaknuti: ${viewedCount}/${HIGHLIGHTS.length}`}
              </div>
            </div>

            {/* Pinned bottom "Izađi sa fona" button shown once all 4 highlights have been viewed */}
            {allHighlightsViewed && !activeHighlight && !selectedPost && !showDmView && (
              <div className="relative z-20 px-4 pt-2 pb-1 bg-gradient-to-t from-[#0B0F14] via-[#0B0F14] to-transparent shrink-0">
                <button
                  type="button"
                  onClick={() => (onExitPhone ?? onBackToCar)?.()}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#A855F7] text-[13px] font-black tracking-wide text-white shadow-[0_8px_24px_rgba(244,114,182,0.45)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
                >
                  Izađi sa fona
                </button>
              </div>
            )}

            {/* Bottom home bar */}
            <div className="relative z-20 pb-2 pt-1 flex justify-center shrink-0">
              <div className="w-28 h-1 rounded-full bg-white/75" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
