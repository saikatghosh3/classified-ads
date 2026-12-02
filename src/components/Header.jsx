"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { FiSun, FiMoon } from "react-icons/fi";
import Logo from "./Logo.jsx";
import SearchBar from "./SearchBar.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { logoutUser } from "../store/authSlice.js";

export default function Header({ categories = [], locationsData = {} }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const [animKey, setAnimKey] = useState(0);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleToggleTheme = () => {
    toggleTheme();
    setAnimKey((k) => k + 1);
  };

  const isDark = theme === "dark";

  const isAdmin = pathname?.startsWith("/admin");

  const hideSearch =
    pathname === "/locations" ||
    pathname === "/help" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/post-ad" ||
    pathname === "/choose-city" ||
    pathname === "/terms" ||
    pathname === "/about" ||
    pathname === "/privacy" ||
    pathname === "/contact" ||
    pathname === "/careers" ||
    /^\/category\/[^/]+\/[^/]+$/.test(pathname) ||
    /^\/ad\/[^/]+$/.test(pathname);
  const hideTopNav = false;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const themeToggleButton = "bg-transparent border-0 cursor-pointer p-0 inline-flex items-center justify-center text-[var(--text-header)]";
  const themeToggleIcon = "inline-flex relative w-[16px] h-[16px] [transform-style:preserve-3d]";
  const themeToggleFace = "absolute inset-0 inline-flex items-center justify-center [backface-visibility:hidden]";

  if (isAdmin) return null;

  return (
    <header className="bg-[var(--bg-header)] text-[var(--text-header)] shadow-[0_12px_22px_rgba(0,0,0,0.10)]">
      <div className="w-[1140px] h-[42px] mx-auto relative max-[900px]:w-full">
        <Logo compact={false} />
        {!hideTopNav ? (
          <>
            <nav className="hidden min-[901px]:flex absolute top-1/2 right-0 -translate-y-1/2 gap-[45px] text-[15px] font-normal items-center">
              {user ? (
                <>
                  <span className="text-[var(--text-header)] max-w-[160px] truncate" title={user.email}>
                    Hi, {user.name || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="bg-transparent border-0 p-0 cursor-pointer text-[var(--text-header)] text-[15px] font-normal"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <Link href="/login" className="text-[var(--text-header)] no-underline">Log in</Link>
              )}
              <Link href="/help" className="text-[var(--text-header)] no-underline">Help</Link>
              <Link href="/choose-city" className="text-[var(--text-header)] no-underline">Post an ad (free)</Link>
              <button
                className={themeToggleButton}
                onClick={handleToggleTheme}
                aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              >
                <span key={animKey} className={`${themeToggleIcon} ${isDark ? "animate-[flip-to-dark_0.5s_ease_forwards]" : "animate-[flip-to-light_0.5s_ease_forwards]"}`}>
                  <span className={themeToggleFace}><FiMoon size={16} /></span>
                  <span className={`${themeToggleFace} [transform:rotateY(180deg)]`}><FiSun size={16} /></span>
                </span>
              </button>
            </nav>
            <div className="hidden max-[900px]:flex absolute top-1/2 right-0 -translate-y-1/2 h-[35px]" ref={menuRef}>
              <button
                className={`${themeToggleButton} max-[900px]:inline-flex`}
                onClick={handleToggleTheme}
                aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              >
                <span key={animKey} className={`${themeToggleIcon} ${isDark ? "animate-[flip-to-dark_0.5s_ease_forwards]" : "animate-[flip-to-light_0.5s_ease_forwards]"}`}>
                  <span className={themeToggleFace}><FiMoon size={16} /></span>
                  <span className={`${themeToggleFace} [transform:rotateY(180deg)]`}><FiSun size={16} /></span>
                </span>
              </button>
              <button
                className={`hidden max-[900px]:flex w-[50px] h-[35px] border-0 text-[var(--text-header)] text-[24px] cursor-pointer items-center justify-center p-0 ${menuOpen ? "bg-[var(--color-orange)]" : "bg-[var(--bg-header)]"}`}
                aria-label="Menu"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                ☰
              </button>
              {menuOpen && (
                <div className="absolute top-[35px] right-0 w-[200px] bg-[var(--bg-header)] z-[1000] flex flex-col border-l border-b border-r border-[var(--text-header)]">
                  {user ? (
                    <>
                      <span className="text-[var(--text-header)] p-[12px_16px] text-[14px] border-t border-[var(--text-header)] text-left truncate">
                        Hi, {user.name || user.email}
                      </span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="bg-transparent text-[var(--text-header)] p-[12px_16px] text-[18px] border-t border-[var(--text-header)] text-left cursor-pointer"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <Link href="/login" className="text-[var(--text-header)] no-underline p-[12px_16px] text-[18px] border-t border-[var(--text-header)] text-left">Log in</Link>
                  )}
                  <Link href="/help" className="text-[var(--text-header)] no-underline p-[12px_16px] text-[18px] border-t border-[var(--text-header)] text-left">Help</Link>
                  <Link href="/choose-city" className="text-[var(--text-header)] no-underline p-[12px_16px] text-[18px] border-t border-[var(--text-header)] text-left">Post an ad</Link>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
      {!hideSearch && <SearchBar categories={categories} locationsData={locationsData} />}
    </header>
  );
}
