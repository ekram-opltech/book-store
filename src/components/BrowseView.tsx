"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Filter,
  Grid2X2,
  List,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/categories";
import { BookCard } from "@/components/BookCard";

interface BrowseViewProps {
  presetMode?: "all" | "new-arrivals" | "best-sellers";
  presetCategorySlug?: string;
}

const PRICE_BUCKETS = [
  { id: "under-100", label: "Under ₹100", min: 0, max: 99 },
  { id: "100-200", label: "₹100 – ₹200", min: 100, max: 200 },
  { id: "200-500", label: "₹200 – ₹500", min: 201, max: 500 },
  { id: "500-1000", label: "₹500 – ₹1,000", min: 501, max: 1000 },
  { id: "over-1000", label: "Over ₹1,000", min: 1001, max: 999999 },
];

export function BrowseView({ presetMode = "all", presetCategorySlug }: BrowseViewProps) {
  const searchParams = useSearchParams();
  const { books } = useStore();

  const initialQuery = searchParams.get("q") || "";
  const initialCat = presetCategorySlug || searchParams.get("category") || "";
  const initialSub = searchParams.get("sub") || "";
  const initialPrice = searchParams.get("price") || "";

  const [searchText, setSearchText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedSub, setSelectedSub] = useState(initialSub);

  const paramQ = searchParams.get("q") || "";
  const paramCat = presetCategorySlug || searchParams.get("category") || "";
  const paramSub = searchParams.get("sub") || "";
  const paramPrice = searchParams.get("price") || "";

  useEffect(() => {
    setSearchText(paramQ);
    setSelectedCategory(paramCat);
    setSelectedSub(paramSub);
    setSelectedPriceBucket(paramPrice);
    setPage(1);
  }, [paramQ, paramCat, paramSub, paramPrice]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedPublishers, setSelectedPublishers] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [selectedPriceBucket, setSelectedPriceBucket] = useState(initialPrice);
  const [minRating4, setMinRating4] = useState(false);
  const [onlyNewCondition, setOnlyNewCondition] = useState(true);
  const [minDiscount, setMinDiscount] = useState(0);

  const [sortBy, setSortBy] = useState<
    "relevance" | "price-asc" | "price-desc" | "newest" | "bestselling" | "rating"
  >(presetMode === "new-arrivals" ? "newest" : presetMode === "best-sellers" ? "bestselling" : "relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Collapsible filter groups
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    price: true,
    format: true,
    subject: true,
    publisher: true,
    language: true,
    author: false,
    reviews: true,
    condition: true,
    discount: true,
    origin: true,
  });

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleArrayValue = (arr: string[], setter: (v: string[]) => void, val: string) => {
    setPage(1);
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  // Facet counts derived from catalogue
  const facets = useMemo(() => {
    const countBy = (fn: (b: (typeof books)[number]) => string) => {
      const map = new Map<string, number>();
      books.forEach((b) => {
        const key = fn(b);
        map.set(key, (map.get(key) || 0) + 1);
      });
      return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    };
    return {
      subjects: countBy((b) => b.subject),
      publishers: countBy((b) => b.publisher),
      formats: countBy((b) => b.format),
      languages: countBy((b) => b.language),
      authors: countBy((b) => b.author),
      origins: countBy((b) => b.countryOfOrigin),
    };
  }, [books]);

  const filteredBooks = useMemo(() => {
    let list = [...books];

    if (presetMode === "new-arrivals") list = list.filter((b) => b.isNewArrival);
    if (presetMode === "best-sellers") list = list.filter((b) => b.isBestSeller);

    if (searchText.trim()) {
      const raw = searchText.trim();
      const isbn = raw.replace(/-/g, "").toLowerCase();
      const q = raw.toLowerCase();
      list = list.filter(
        (b) =>
          b.isbn13.toLowerCase().includes(isbn) ||
          b.isbn10.toLowerCase().includes(isbn) ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.publisher.toLowerCase().includes(q)
      );
    }

    if (selectedCategory) list = list.filter((b) => b.categorySlug === selectedCategory);
    if (selectedSub) list = list.filter((b) => b.subcategorySlug === selectedSub);
    if (selectedSubjects.length) list = list.filter((b) => selectedSubjects.includes(b.subject));
    if (selectedPublishers.length)
      list = list.filter((b) => selectedPublishers.includes(b.publisher));
    if (selectedFormats.length) list = list.filter((b) => selectedFormats.includes(b.format));
    if (selectedLanguages.length) list = list.filter((b) => selectedLanguages.includes(b.language));
    if (selectedAuthors.length) list = list.filter((b) => selectedAuthors.includes(b.author));
    if (selectedOrigins.length)
      list = list.filter((b) => selectedOrigins.includes(b.countryOfOrigin));

    if (selectedPriceBucket) {
      const bucket = PRICE_BUCKETS.find((p) => p.id === selectedPriceBucket);
      if (bucket) {
        list = list.filter((b) => b.price >= bucket.min && b.price <= bucket.max);
      }
    }

    if (minRating4) list = list.filter((b) => b.avgRating >= 4);
    if (onlyNewCondition) list = list.filter((b) => b.condition === "New");
    if (minDiscount > 0) list = list.filter((b) => b.discountPercent >= minDiscount);

    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.sort((a, b) => b.publishedYear - a.publishedYear);
        break;
      case "bestselling":
        list.sort((a, b) => b.salesCount - a.salesCount);
        break;
      case "rating":
        list.sort((a, b) => b.avgRating - a.avgRating);
        break;
      default:
        break;
    }

    return list;
  }, [
    books,
    presetMode,
    searchText,
    selectedCategory,
    selectedSub,
    selectedSubjects,
    selectedPublishers,
    selectedFormats,
    selectedLanguages,
    selectedAuthors,
    selectedOrigins,
    selectedPriceBucket,
    minRating4,
    onlyNewCondition,
    minDiscount,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const paginatedBooks = filteredBooks.slice((page - 1) * pageSize, page * pageSize);

  const clearAllFilters = () => {
    setSearchText("");
    setSelectedCategory("");
    setSelectedSub("");
    setSelectedSubjects([]);
    setSelectedPublishers([]);
    setSelectedFormats([]);
    setSelectedLanguages([]);
    setSelectedAuthors([]);
    setSelectedOrigins([]);
    setSelectedPriceBucket("");
    setMinRating4(false);
    setMinDiscount(0);
    setPage(1);
  };

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedPriceBucket ? 1 : 0) +
    selectedSubjects.length +
    selectedPublishers.length +
    selectedFormats.length +
    selectedLanguages.length +
    selectedAuthors.length +
    selectedOrigins.length +
    (minRating4 ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0);

  const activeCategoryObj = CATEGORIES.find((c) => c.slug === selectedCategory);

  const FilterSection = ({
    id,
    title,
    children,
  }: {
    id: string;
    title: string;
    children: React.ReactNode;
  }) => {
    const open = openSections[id];
    return (
      <div className="border-b border-stone-border py-3.5">
        <button
          onClick={() => toggleSection(id)}
          className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-ink cursor-pointer"
        >
          <span>{title}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && <div className="mt-3 space-y-1.5">{children}</div>}
      </div>
    );
  };

  const filterSidebarContent = (
    <div className="space-y-1">
      <div className="flex items-center justify-between pb-3 border-b border-stone-border">
        <h2 className="font-serif text-base font-bold text-ink flex items-center gap-2">
          <Filter className="h-4 w-4 text-terracotta" />
          Refine Results
        </h2>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-terracotta hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <FilterSection id="category" title="Category">
        <div className="max-h-56 overflow-y-auto pr-1 space-y-1 scrollbar-thin">
          <button
            onClick={() => {
              setSelectedCategory("");
              setSelectedSub("");
              setPage(1);
            }}
            className={`block w-full text-left rounded px-2 py-1 text-xs cursor-pointer ${
              !selectedCategory ? "bg-ink font-bold text-white" : "text-ink hover:bg-sand"
            }`}
          >
            All Categories ({books.length})
          </button>
          {CATEGORIES.map((cat) => (
            <div key={cat.id}>
              <button
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSelectedSub("");
                  setPage(1);
                }}
                className={`block w-full text-left rounded px-2 py-1 text-xs cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-terracotta/15 font-bold text-terracotta"
                    : "text-ink hover:bg-sand"
                }`}
              >
                {cat.name}
              </button>
              {selectedCategory === cat.slug && (
                <div className="ml-3 mt-1 space-y-1 border-l border-stone-border pl-2">
                  {cat.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setSelectedSub(selectedSub === sub.slug ? "" : sub.slug);
                        setPage(1);
                      }}
                      className={`block w-full text-left text-[11px] py-0.5 cursor-pointer ${
                        selectedSub === sub.slug
                          ? "font-bold text-terracotta"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Price Range Buckets */}
      <FilterSection id="price" title="Price Range (INR)">
        {PRICE_BUCKETS.map((b) => (
          <label key={b.id} className="flex items-center gap-2 text-xs text-ink cursor-pointer">
            <input
              type="radio"
              name="priceBucket"
              checked={selectedPriceBucket === b.id}
              onChange={() => {
                setSelectedPriceBucket(selectedPriceBucket === b.id ? "" : b.id);
                setPage(1);
              }}
              className="accent-terracotta"
            />
            <span>{b.label}</span>
          </label>
        ))}
        {selectedPriceBucket && (
          <button
            onClick={() => setSelectedPriceBucket("")}
            className="text-[11px] text-terracotta font-semibold hover:underline cursor-pointer"
          >
            Reset price
          </button>
        )}
      </FilterSection>

      {/* Book Format */}
      <FilterSection id="format" title="Book Format">
        {facets.formats.map(([fmt, count]) => (
          <label key={fmt} className="flex items-center justify-between text-xs text-ink cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedFormats.includes(fmt)}
                onChange={() => toggleArrayValue(selectedFormats, setSelectedFormats, fmt)}
                className="accent-terracotta rounded"
              />
              {fmt}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">({count})</span>
          </label>
        ))}
      </FilterSection>

      {/* Subject */}
      <FilterSection id="subject" title="Subject">
        <div className="max-h-40 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
          {facets.subjects.map(([subj, count]) => (
            <label
              key={subj}
              className="flex items-center justify-between text-xs text-ink cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <input
                  type="checkbox"
                  checked={selectedSubjects.includes(subj)}
                  onChange={() => toggleArrayValue(selectedSubjects, setSelectedSubjects, subj)}
                  className="accent-terracotta"
                />
                <span className="truncate">{subj}</span>
              </span>
              <span className="font-mono text-[11px] text-ink-muted">({count})</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Publisher */}
      <FilterSection id="publisher" title="Publisher">
        <div className="max-h-40 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
          {facets.publishers.map(([pub, count]) => (
            <label
              key={pub}
              className="flex items-center justify-between text-xs text-ink cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <input
                  type="checkbox"
                  checked={selectedPublishers.includes(pub)}
                  onChange={() => toggleArrayValue(selectedPublishers, setSelectedPublishers, pub)}
                  className="accent-terracotta"
                />
                <span className="truncate">{pub}</span>
              </span>
              <span className="font-mono text-[11px] text-ink-muted">({count})</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Language */}
      <FilterSection id="language" title="Language">
        {facets.languages.map(([lang, count]) => (
          <label
            key={lang}
            className="flex items-center justify-between text-xs text-ink cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedLanguages.includes(lang)}
                onChange={() => toggleArrayValue(selectedLanguages, setSelectedLanguages, lang)}
                className="accent-terracotta"
              />
              {lang}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">({count})</span>
          </label>
        ))}
      </FilterSection>

      {/* Author */}
      <FilterSection id="author" title="Author">
        <div className="max-h-40 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
          {facets.authors.map(([auth, count]) => (
            <label
              key={auth}
              className="flex items-center justify-between text-xs text-ink cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <input
                  type="checkbox"
                  checked={selectedAuthors.includes(auth)}
                  onChange={() => toggleArrayValue(selectedAuthors, setSelectedAuthors, auth)}
                  className="accent-terracotta"
                />
                <span className="truncate">{auth}</span>
              </span>
              <span className="font-mono text-[11px] text-ink-muted">({count})</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Customer Reviews */}
      <FilterSection id="reviews" title="Customer Reviews">
        <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={minRating4}
            onChange={(e) => {
              setMinRating4(e.target.checked);
              setPage(1);
            }}
            className="accent-terracotta"
          />
          <span className="inline-flex items-center gap-1">
            {[1, 2, 3, 4].map((s) => (
              <Star key={s} className="h-3.5 w-3.5 fill-amber-gold text-amber-gold" />
            ))}
            <span className="ml-1 font-medium">4 Stars &amp; Up</span>
          </span>
        </label>
      </FilterSection>

      {/* Item Condition */}
      <FilterSection id="condition" title="Item Condition">
        <label className="flex items-center justify-between text-xs text-ink cursor-pointer">
          <span className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={onlyNewCondition}
              onChange={(e) => setOnlyNewCondition(e.target.checked)}
              className="accent-terracotta"
            />
            New (Publisher Sealed)
          </span>
          <span className="font-mono text-[11px] text-ink-muted">({books.length})</span>
        </label>
      </FilterSection>

      {/* Discount */}
      <FilterSection id="discount" title="Discount">
        {[10, 25, 35].map((pct) => (
          <label key={pct} className="flex items-center gap-2 text-xs text-ink cursor-pointer">
            <input
              type="radio"
              name="discountPct"
              checked={minDiscount === pct}
              onChange={() => {
                setMinDiscount(minDiscount === pct ? 0 : pct);
                setPage(1);
              }}
              className="accent-terracotta"
            />
            <span>{pct}% Off or more</span>
          </label>
        ))}
      </FilterSection>

      {/* Country of Origin */}
      <FilterSection id="origin" title="Country of Origin">
        {facets.origins.map(([origin, count]) => (
          <label
            key={origin}
            className="flex items-center justify-between text-xs text-ink cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedOrigins.includes(origin)}
                onChange={() => toggleArrayValue(selectedOrigins, setSelectedOrigins, origin)}
                className="accent-terracotta"
              />
              {origin}
            </span>
            <span className="font-mono text-[11px] text-ink-muted">({count})</span>
          </label>
        ))}
      </FilterSection>
    </div>
  );

  const pageHeading =
    presetMode === "new-arrivals"
      ? "New Arrivals"
      : presetMode === "best-sellers"
        ? "Best Sellers"
        : activeCategoryObj
          ? activeCategoryObj.name
          : "Browse Complete Catalogue";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Page Title & Search Filter */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-border pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-terracotta">
            Storefront Catalogue
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">{pageHeading}</h1>
          {activeCategoryObj && (
            <p className="text-sm text-ink-muted mt-1">{activeCategoryObj.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-stone-border bg-paper px-3.5 py-2 text-xs font-bold text-ink shadow-xs"
          >
            <Filter className="h-4 w-4 text-terracotta" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort books"
            className="rounded-xl border border-stone-border bg-paper px-3 py-2 text-xs sm:text-sm font-semibold text-ink outline-none focus:border-terracotta cursor-pointer"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Published</option>
            <option value="bestselling">Best Selling</option>
            <option value="rating">Highest Rated</option>
          </select>

          {/* Grid/List Toggle */}
          <div className="hidden sm:flex rounded-xl border border-stone-border bg-paper p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === "grid" ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              <Grid2X2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === "list" ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Layout: Left Sidebar (Desktop) + Results Grid */}
      <div className="flex gap-8 items-start">
        <aside className="hidden lg:block w-72 shrink-0 rounded-2xl border border-stone-border bg-paper p-5 shadow-xs sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-thin">
          {filterSidebarContent}
        </aside>

        <div className="flex-1 min-w-0">
          {/* Inline Instant Search within Catalogue */}
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              placeholder="Filter results by ISBN-10, ISBN-13, Title, Author, or Publisher..."
              className="w-full rounded-xl border border-stone-border bg-paper py-2.5 pl-10 pr-20 text-sm text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  setPage(1);
                }}
                className="absolute right-3 top-2.5 text-xs font-bold text-terracotta hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Active Filter Summary */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <p>
              Showing <strong className="text-ink">{filteredBooks.length}</strong> results
              {searchText && (
                <span>
                  {" "}
                  for &ldquo;<strong className="text-ink">{searchText}</strong>&rdquo;
                </span>
              )}
            </p>
          </div>

          {paginatedBooks.length === 0 ? (
            <div className="rounded-2xl border border-stone-border bg-paper p-12 text-center">
              <p className="font-serif text-xl font-bold text-ink">No matching books found</p>
              <p className="text-sm text-ink-muted mt-1 mb-4">
                Try clearing some filters or searching by a different ISBN, title, or author.
              </p>
              <button
                onClick={clearAllFilters}
                className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-terracotta cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedBooks.map((book) => (
                <BookCard key={book.id} book={book} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedBooks.map((book) => (
                <BookCard key={book.id} book={book} viewMode="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPage(idx + 1)}
                  className={`h-9 w-9 rounded-lg text-xs font-bold cursor-pointer ${
                    page === idx + 1
                      ? "bg-ink text-white"
                      : "border border-stone-border bg-paper text-ink hover:bg-sand"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-border px-4 py-3.5">
              <span className="font-serif text-lg font-bold text-ink">Filter Books</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-sand"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">{filterSidebarContent}</div>
            <div className="border-t border-stone-border p-4 bg-cream">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-xl bg-terracotta py-2.5 text-sm font-bold text-white"
              >
                Show {filteredBooks.length} Books
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
