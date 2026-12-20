import { useEffect, useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { getStoredStories } from '../lib/stories.js';

export default function CategoryStories({ activeCategory = '', onSelectCategory }) {
  const [stories, setStories] = useState(() => getStoredStories());
  const [viewedStories, setViewedStories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hanan-viewed-stories-v1') || '[]');
    } catch {
      return [];
    }
  });
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  // Listen for custom admin story updates
  useEffect(() => {
    const handleUpdate = () => setStories(getStoredStories());
    window.addEventListener('hanan-stories-updated', handleUpdate);
    return () => window.removeEventListener('hanan-stories-updated', handleUpdate);
  }, []);

  // Save viewed stories to localStorage
  const markAsViewed = (id) => {
    if (!viewedStories.includes(id)) {
      const next = [...viewedStories, id];
      setViewedStories(next);
      try {
        localStorage.setItem('hanan-viewed-stories-v1', JSON.stringify(next));
      } catch {}
    }
  };

  const openStory = (index) => {
    setActiveStoryIndex(index);
    setProgress(0);
    setIsPaused(false);
    markAsViewed(stories[index].id);
  };

  const closeStory = () => {
    setActiveStoryIndex(null);
    setProgress(0);
    setIsPaused(false);
  };

  const nextStory = () => {
    if (activeStoryIndex !== null) {
      if (activeStoryIndex < stories.length - 1) {
        const nextIdx = activeStoryIndex + 1;
        setActiveStoryIndex(nextIdx);
        setProgress(0);
        markAsViewed(stories[nextIdx].id);
      } else {
        closeStory();
      }
    }
  };

  const prevStory = () => {
    if (activeStoryIndex !== null) {
      if (activeStoryIndex > 0) {
        const prevIdx = activeStoryIndex - 1;
        setActiveStoryIndex(prevIdx);
        setProgress(0);
        markAsViewed(stories[prevIdx].id);
      } else {
        closeStory();
      }
    }
  };

  // Story Timer (5 seconds auto-advance)
  useEffect(() => {
    if (activeStoryIndex === null || isPaused) return;

    const interval = 50; // update every 50ms
    const step = 100 / (5000 / interval); // 5000ms total

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextStory();
          return 0;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [activeStoryIndex, isPaused]);

  const currentStory = activeStoryIndex !== null ? stories[activeStoryIndex] : null;

  return (
    <>
      {/* INSTA / WHATSAPP / TIKTOK STYLE STORY CIRCLES BAR */}
      <div className="story-bar-wrapper">
        <div className="container">
          <div className="story-bar-header">
            <span className="story-bar-title">
              <Icons.Zap size={14} className="text-cyan" /> Category Deals & Stories
            </span>
            <span className="story-bar-hint">Tap to view live category deals</span>
          </div>

          <div className="story-circles-scroll">
            {/* ALL PRODUCTS PILL */}
            <button
              type="button"
              className={`story-circle-item ${!activeCategory ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('')}
            >
              <div className="story-ring all-ring">
                <div className="story-avatar all-avatar">
                  <Icons.Grid size={22} />
                </div>
              </div>
              <span className="story-label">All Tech</span>
            </button>

            {/* CATEGORY STORY CIRCLES */}
            {stories.map((story, index) => {
              const Icon = Icons[story.icon] || Icons.Package;
              const isViewed = viewedStories.includes(story.id);
              const isSelected = activeCategory === story.id;

              return (
                <div key={story.id} className="story-item-container">
                  <button
                    type="button"
                    className={`story-circle-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => openStory(index)}
                  >
                    <div
                      className={`story-ring ${isViewed ? 'viewed' : 'unviewed'}`}
                      style={{ '--ring-gradient': story.ringGradient }}
                    >
                      <div
                        className="story-avatar"
                        style={{ backgroundImage: `url(${story.image})` }}
                      >
                        <div className="story-avatar-overlay">
                          <Icon size={18} />
                        </div>
                      </div>
                    </div>
                    <span className="story-label">{story.label}</span>
                    {!isViewed && <span className="story-live-dot" />}
                  </button>

                  {/* Filter Chip Button */}
                  <button
                    type="button"
                    className={`story-filter-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => onSelectCategory?.(story.id)}
                    title={`Filter by ${story.label}`}
                  >
                    {isSelected ? 'Selected' : 'Filter'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FULL-SCREEN STORY VIEWER MODAL */}
      <AnimatePresence>
        {activeStoryIndex !== null && currentStory && (
          <motion.div
            className="story-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="story-modal-backdrop" onClick={closeStory} />

            <motion.div
              className="story-modal-container"
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onMouseDown={() => setIsPaused(true)}
              onMouseUp={() => setIsPaused(false)}
              onTouchStart={() => setIsPaused(true)}
              onTouchEnd={() => setIsPaused(false)}
            >
              {/* TOP STORY PROGRESS BARS */}
              <div className="story-progress-bar-row">
                {stories.map((s, idx) => (
                  <div key={s.id} className="story-progress-track">
                    <div
                      className="story-progress-fill"
                      style={{
                        width:
                          idx < activeStoryIndex
                            ? '100%'
                            : idx === activeStoryIndex
                            ? `${progress}%`
                            : '0%'
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* STORY HEADER */}
              <div className="story-modal-header">
                <div className="story-author-info">
                  <div className="story-author-avatar">
                    <Icons.Zap size={16} />
                  </div>
                  <div>
                    <strong>{currentStory.label}</strong>
                    <small>Hanan Official · {currentStory.badge}</small>
                  </div>
                </div>

                <div className="story-header-actions">
                  <button
                    type="button"
                    className="story-icon-btn"
                    onClick={() => setIsPaused(!isPaused)}
                    title={isPaused ? 'Resume' : 'Pause'}
                  >
                    {isPaused ? <Icons.Play size={18} /> : <Icons.Pause size={18} />}
                  </button>

                  <button
                    type="button"
                    className="story-icon-btn close-btn"
                    onClick={closeStory}
                    title="Close Story"
                  >
                    <Icons.X size={20} />
                  </button>
                </div>
              </div>

              {/* MAIN LUXURY STORY MEDIA CARD */}
              <div className="story-media-card">
                <img
                  src={currentStory.image}
                  alt={currentStory.title}
                  className="story-bg-image"
                />
                <div className="story-media-gradient" />

                {/* Floating Discount Tag */}
                <span className="story-discount-tag">
                  <Icons.Sparkles size={14} /> {currentStory.discount}
                </span>

                {/* STORY CONTENT OVERLAY */}
                <div className="story-content-box">
                  <span className="eyebrow glass">{currentStory.badge}</span>
                  <h2>{currentStory.title}</h2>
                  <p>{currentStory.subtitle}</p>

                  <div className="story-action-buttons">
                    <button
                      type="button"
                      className="btn btn-primary btn-large story-cta-btn"
                      onClick={() => {
                        onSelectCategory?.(currentStory.id);
                        closeStory();
                      }}
                    >
                      Shop {currentStory.label} Deals <Icons.ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* NAVIGATION ARROWS FOR DESKTOP */}
              <button
                type="button"
                className="story-nav-btn prev"
                onClick={prevStory}
                aria-label="Previous Story"
              >
                <Icons.ChevronLeft size={24} />
              </button>

              <button
                type="button"
                className="story-nav-btn next"
                onClick={nextStory}
                aria-label="Next Story"
              >
                <Icons.ChevronRight size={24} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
