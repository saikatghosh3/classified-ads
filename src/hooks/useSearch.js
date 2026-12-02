"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import useDebounce from "./useDebounce.js";

export default function useSearch() {
  const pathname = usePathname();
  const router = useRouter();

  const parts = (pathname || "/").split("/");
  const isCategory = parts[1] === "category";
  const pathCategorySlug = isCategory ? parts[2] || null : null;
  const pathSubCategorySlug = isCategory ? parts[3] || null : null;

  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState(pathCategorySlug);
  const [subCategorySlug, setSubCategorySlug] = useState(pathSubCategorySlug);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    setCategorySlug(pathCategorySlug);
    setSubCategorySlug(pathSubCategorySlug);
  }, [pathCategorySlug, pathSubCategorySlug]);

  const handleCategorySelect = useCallback((slug) => {
    setCategorySlug(slug);
    setSubCategorySlug(null);
  }, []);

  const handleSubcategorySelect = useCallback((slug) => {
    setSubCategorySlug(slug);
  }, []);

  const handleSearch = useCallback(
    (e) => {
      if (e) e.preventDefault();
      const params = new URLSearchParams();
      const q = query.trim();
      if (q) params.set("q", q);
      if (categorySlug) params.set("cat", categorySlug);
      if (subCategorySlug && subCategorySlug !== `all-${categorySlug}`) {
        params.set("sub", subCategorySlug);
      }
      router.push(`/search?${params.toString()}`);
    },
    [query, categorySlug, subCategorySlug, router]
  );

  return {
    query,
    setQuery,
    debouncedQuery,
    categorySlug,
    subCategorySlug,
    handleCategorySelect,
    handleSubcategorySelect,
    handleSearch,
  };
}
