"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import useSearch from "../hooks/useSearch.js";

const fieldBase = "h-[30px] border border-[var(--border-input)] bg-[var(--bg-select)] text-[var(--text-select)] p-[5px_13px] text-[17px] leading-[19px] no-underline flex items-center justify-between whitespace-nowrap";
const fieldHover = "hover:bg-[var(--bg-dropdown-hover)] hover:text-[var(--text-header)]";
const labelSpan = "overflow-hidden text-ellipsis whitespace-nowrap flex-1 text-left text-[18px] ml-[5px] leading-none";
const arrowSpan = "text-[18px] ml-[5px] leading-none";
const catButton = "p-[5px_13px] text-[var(--text-dropdown)] text-[15px] whitespace-nowrap bg-transparent border-none text-left cursor-pointer w-full hover:bg-[var(--bg-dropdown-hover)] hover:text-[var(--text-header)]";
const mobileCatButton = "p-[8px_13px] text-[var(--text-dropdown)] text-[15px] whitespace-nowrap bg-transparent border-none text-left cursor-pointer w-full box-border hover:bg-[var(--bg-dropdown-hover)] hover:text-[var(--text-header)]";

export default function SearchBar({ categories = [], locationsData = {} }) {
  const router = useRouter();
  const allLocationEntries = Object.values(locationsData.allLocations || {}).flat();
  const {
    query,
    setQuery,
    categorySlug,
    subCategorySlug,
    handleCategorySelect: hookCategorySelect,
    handleSubcategorySelect: hookSubcategorySelect,
  } = useSearch();

  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [showSubcatDropdown, setShowSubcatDropdown] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedLocationSlug, setSelectedLocationSlug] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const dropdownRef = useRef(null);
  const catRef = useRef(null);
  const subcatRef = useRef(null);
  const mobileCatRef = useRef(null);
  const mobileLocRef = useRef(null);
  const searchInputRef = useRef(null);

  const currentCat = categories.find(c => c.slug === categorySlug);
  const currentCatName = currentCat ? currentCat.name : "All Categories";

  let subcategories = currentCat ? currentCat.subcategories : [];
  if (!Array.isArray(subcategories)) subcategories = [];
  const currentSubcat = subcategories.find(s => s.slug === subCategorySlug);
  const currentSubcatName = currentSubcat ? currentSubcat.name : currentCat ? `All ${currentCat.name}` : "";

  const filteredLocations = locationFilter.trim()
    ? allLocationEntries.filter(loc =>
        loc.name.toLowerCase().includes(locationFilter.toLowerCase())
      )
    : allLocationEntries.slice(0, 20);

  const handleLocationClick = () => {
    setShowLocationDropdown(!showLocationDropdown);
    setLocationFilter("");
  };

  const handleLocationSelect = (name, slug) => {
    setSelectedLocation(name);
    setSelectedLocationSlug(slug);
    setShowLocationDropdown(false);
    setLocationFilter("");
  };

  const handleMoreLocations = () => {
    router.push("/locations");
    setShowLocationDropdown(false);
  };

  const handleCategorySelect = (slug) => {
    hookCategorySelect(slug);
    setShowCatDropdown(false);
    if (slug) {
      setShowSubcatDropdown(true);
    }
  };

  const handleSubcategorySelect = (slug) => {
    hookSubcategorySelect(slug);
    setShowSubcatDropdown(false);

    if (window.innerWidth > 900) {
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }, 0);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const q = query.trim();
    if (q) params.set("q", q);
    if (categorySlug) params.set("cat", categorySlug);
    if (subCategorySlug && subCategorySlug !== `all-${categorySlug}`) {
      params.set("sub", subCategorySlug);
    }
    if (selectedLocationSlug) {
      params.set("loc", selectedLocationSlug);
    }
    router.push(`/search?${params.toString()}`);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          mobileLocRef.current && !mobileLocRef.current.contains(event.target)) {
        setShowLocationDropdown(false);
      }
      if (catRef.current && !catRef.current.contains(event.target) &&
          mobileCatRef.current && !mobileCatRef.current.contains(event.target)) {
        setShowCatDropdown(false);
      }
      if (subcatRef.current && !subcatRef.current.contains(event.target)) {
        setShowSubcatDropdown(false);
      }
      if (mobileCatRef.current && !mobileCatRef.current.contains(event.target) &&
          mobileLocRef.current && !mobileLocRef.current.contains(event.target) &&
          searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowMobileFilters(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const desktopFilterInput = "h-[30px] w-full p-[7px_10px] border-2 border-[var(--color-orange)] rounded-[3px] text-[13px] outline-none bg-[var(--bg-input)] text-[var(--text-input)]";
  const mobileFilterInput = "w-full p-[7px_10px] border-2 border-[var(--color-orange)] rounded-[3px] text-[13px] outline-none bg-[var(--bg-input)] text-[var(--text-input)]";
  const locationItem = "p-[6px_14px] text-[13px] text-[var(--text-dropdown)] cursor-pointer hover:bg-[var(--bg-dropdown-hover)] hover:text-[var(--text-header)]";
  const moreButton = "w-full text-center p-[6px_0] border-none bg-[var(--bg-location-more)] text-[var(--text-header)] cursor-pointer text-[13px] font-medium hover:bg-[var(--bg-dropdown-hover)] hover:text-[var(--text-header)]";
  const mobileSelect = `${fieldBase} w-full box-border rounded-none text-[14px] [border-top-width:0] hover:bg-[var(--bg-mobile-filter-hover)] hover:text-[var(--text-header)]`;
  const mobileDropdown = "absolute top-full left-0 right-0 w-[200px] min-w-full max-h-[300px] overflow-y-auto z-[1001] bg-[var(--bg-dropdown)] border border-[var(--border-dropdown)] flex flex-col p-[5px_0] box-border";

  return (
    <div className="h-[42px] bg-[var(--bg-page)] max-[900px]:h-auto">
      <form className="w-[1140px] h-[42px] mx-auto pt-[8px] flex max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:p-[8px_10px_0_10px] max-[900px]:box-border max-[900px]:overflow-x-hidden" onSubmit={handleSearchSubmit}>

        <div className="relative hidden min-[901px]:block" ref={catRef}>
          <button
            type="button"
            className={`${fieldBase} ${fieldHover} min-w-[150px]`}
            onClick={() => { setShowCatDropdown(!showCatDropdown); setShowSubcatDropdown(false); }}
          >
            <span className={labelSpan}>{currentCatName}</span> <span className={arrowSpan}>▾</span>
          </button>
          {showCatDropdown && (
            <div className="absolute top-full left-0 min-w-full bg-[var(--bg-dropdown)] border border-[var(--border-dropdown)] z-[1000] flex flex-col p-[5px_0]">
              <button type="button" className={catButton} onClick={() => handleCategorySelect(null)}>All Categories</button>
              {categories.map(c => (
                <button type="button" className={catButton} key={c.slug} onClick={() => handleCategorySelect(c.slug)}>{c.name}</button>
              ))}
            </div>
          )}
        </div>

        {currentCat && (
          <div className="relative hidden min-[901px]:block" ref={subcatRef}>
            <button
              type="button"
              className={`${fieldBase} ${fieldHover} min-w-[150px]`}
              onClick={() => { setShowSubcatDropdown(!showSubcatDropdown); setShowCatDropdown(false); }}
            >
              <span className={labelSpan}>{currentSubcatName}</span> <span className={arrowSpan}>▾</span>
            </button>
            {showSubcatDropdown && (
              <div className="absolute top-full left-0 min-w-full bg-[var(--bg-dropdown)] border border-[var(--border-dropdown)] z-[1000] flex flex-col p-[5px_0]">
                <button type="button" className={catButton} onClick={() => handleSubcategorySelect(null)}>All {currentCat.name}</button>
                {subcategories.filter(s => s.name !== `All ${currentCat.name}` && s.name !== "All Vehicles").map(s => (
                  <button type="button" className={catButton} key={s.slug} onClick={() => handleSubcategorySelect(s.slug)}>{s.name}</button>
                ))}
              </div>
            )}
          </div>
        )}

        <input
          type="search"
          placeholder="Search for..."
          ref={searchInputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (window.innerWidth <= 900) setShowMobileFilters(true); }}
          className="flex-1 h-[30px] border-[var(--border-input)] [border-width:1px_0] p-[3px_13px] bg-[var(--bg-input)] text-[var(--text-input)] text-[17px] max-[900px]:[border-left-width:1px] min-[901px]:focus:[outline:2px_solid_var(--color-orange)] min-[901px]:focus:[outline-offset:-1px] min-[901px]:focus:z-[2] min-[901px]:focus:relative"
        />

        <div className="relative hidden min-[901px]:block" ref={dropdownRef}>
          <button type="button" className={`${fieldBase} ${fieldHover} w-[145px] bg-[var(--bg-page)] [border-left-width:0]`} onClick={handleLocationClick}>
            <span className={labelSpan}>{selectedLocation ? selectedLocation : "in London"}</span> <span className={arrowSpan}>▾</span>
          </button>
          {showLocationDropdown && (
            <div className="absolute top-full left-0 mt-[4px] w-[220px] min-w-[220px] bg-[var(--bg-dropdown)] border border-[var(--border-primary)] rounded-[4px] p-[10px_0] shadow-[0_2px_8px_rgba(0,0,0,0.12)] z-[1000]">
              <div className="p-[0_14px_10px_14px]">
                <input
                  type="text"
                  placeholder="Zip or city"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className={desktopFilterInput}
                  autoFocus
                />
              </div>
              {filteredLocations.slice(0, 1).map((loc) => (
                <div
                  key={loc.slug}
                  className={locationItem}
                  onClick={() => handleLocationSelect(loc.name, loc.slug)}
                >
                  {loc.name}
                </div>
              ))}
              <div className="border-t border-[var(--border-light)] mt-[4px]">
                <button
                  type="button"
                  className={moreButton}
                  onClick={handleMoreLocations}
                >
                  More locations →
                </button>
              </div>
            </div>
          )}
        </div>
        <button type="submit" className="h-[30px] bg-[var(--color-orange)] text-[var(--text-header)] p-[5px_13px] text-[17px] leading-[19px] flex items-center justify-center whitespace-nowrap font-bold cursor-pointer w-[105px] border-0 max-[900px]:text-[13px] max-[900px]:p-[3px_10px]">SEARCH</button>
      </form>

      {showMobileFilters && (
        <div className="flex w-full box-border p-[0_10px]">
          <div className="flex-1 relative" ref={mobileCatRef}>
            <button
              type="button"
              className={`${mobileSelect} [border-right-width:0]`}
              onClick={() => { setShowCatDropdown(!showCatDropdown); setShowSubcatDropdown(false); setShowLocationDropdown(false); }}
            >
              <span className={labelSpan}>{currentCatName}</span> <span className={arrowSpan}>▾</span>
            </button>
            {showCatDropdown && (
              <div className={mobileDropdown}>
                <button type="button" className={mobileCatButton} onClick={() => { handleCategorySelect(null); }}>All Categories</button>
                {categories.map(c => (
                  <button type="button" className={mobileCatButton} key={c.slug} onClick={() => { handleCategorySelect(c.slug); }}>{c.name}</button>
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 relative" ref={mobileLocRef}>
            <button
              type="button"
              className={mobileSelect}
              onClick={() => { setShowLocationDropdown(!showLocationDropdown); setShowCatDropdown(false); setShowSubcatDropdown(false); }}
            >
              <span className={labelSpan}>{selectedLocation ? selectedLocation : "in London"}</span> <span className={arrowSpan}>▾</span>
            </button>
            {showLocationDropdown && (
              <div className={mobileDropdown}>
                <div className="p-[8px_10px]">
                  <input
                    type="text"
                    placeholder="Zip or city"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className={mobileFilterInput}
                  />
                </div>
                {filteredLocations.slice(0, 5).map((loc) => (
                  <button
                    type="button"
                    key={loc.slug}
                    className={mobileCatButton}
                    onClick={() => { handleLocationSelect(loc.name, loc.slug); }}
                  >
                    {loc.name}
                  </button>
                ))}
                <div className="border-t border-[var(--border-light)]">
                  <button type="button" className={mobileCatButton} onClick={() => { handleMoreLocations(); }}>
                    More locations →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
