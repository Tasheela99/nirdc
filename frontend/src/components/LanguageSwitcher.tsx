import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useLanguage } from '../store/LanguageContext';

interface LanguageSwitcherProps {
  isMobile?: boolean;
  transparentTheme?: boolean;
  onOpen?: () => void;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  isMobile = false,
  transparentTheme = false,
  onOpen,
}) => {
  const { languageOptions: languages, currentLanguageOption: currentLang, setLanguage } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
    setIsOpen(false);
  };

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) onOpen?.();
      return next;
    });
  };

  // Inline horizontal pills for inside the mobile glass dropdown panel (>= 44px touch height)
  if (isMobile) {
    return (
      <div className="flex items-center gap-2 shrink-0">
        <Globe
          size={16}
          className={`${transparentTheme ? 'text-white/90' : 'text-[#3A2C33]'} shrink-0`}
          aria-hidden="true"
        />
        <div className="flex items-center gap-1.5" role="group" aria-label="Language">
          {languages.map((lang) => {
            const isSelected = currentLang.code === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  isSelected
                    ? transparentTheme
                      ? 'bg-[#FAF7F2] text-[#7B1E3A] shadow-sm'
                      : 'bg-[#7B1E3A] text-white shadow-sm'
                    : transparentTheme
                    ? 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                    : 'bg-white/75 text-[#3A2C33] hover:bg-white border border-white/80'
                }`}
                aria-label={`Switch to ${lang.nativeName}`}
                aria-pressed={isSelected}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className={`lg-lang-btn ${transparentTheme ? 'lg-lang-btn--hero' : 'lg-lang-btn--light'}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Change language (current: ${currentLang.nativeName})`}
      >
        <Globe size={15} className="shrink-0" aria-hidden="true" />
        <span className="shrink-0">{currentLang.label}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
            className="lg-dropdown-panel w-44"
          >
            <div className="space-y-0.5">
              {languages.map((lang) => {
                const isSelected = currentLang.code === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="menuitem"
                    data-active={isSelected ? 'true' : undefined}
                    onClick={() => handleLanguageChange(lang.code)}
                    className="lg-dropdown-item"
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-xs font-mono opacity-75">{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LanguageSwitcher;
