"use client";

import React from "react";
import { Book } from "@/types/bookstore";
import { BookOpen, Headphones, Tablet } from "lucide-react";

interface BookCoverProps {
  book: Book;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

export function BookCover({ book, size = "md", className = "" }: BookCoverProps) {
  const { coverPalette } = book;

  const sizeClasses = {
    xs: "w-12 h-16 p-1.5 text-[7px]",
    sm: "w-20 h-28 p-2 text-[9px]",
    md: "w-full aspect-[3/4] p-4 text-xs",
    lg: "w-full max-w-[300px] aspect-[3/4] p-6 text-sm",
  }[size];

  return (
    <div
      className={`relative overflow-hidden rounded-lg shadow-md select-none flex flex-col justify-between transition-transform duration-300 ${sizeClasses} ${className}`}
      style={{
        backgroundColor: coverPalette.bg,
        color: coverPalette.text,
      }}
    >
      {/* Realistic left spine shadow */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3 opacity-35"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(255,255,255,0.22) 55%, rgba(0,0,0,0) 100%)",
        }}
      />
      {/* Subtle geometric accent */}
      <div
        className="pointer-events-none absolute -right-8 -bottom-8 h-28 w-28 rounded-full opacity-15"
        style={{ backgroundColor: coverPalette.accent }}
      />

      {/* Top row: publisher badge + format icon */}
      <div className="relative z-10 flex items-center justify-between gap-1 pl-1">
        {size !== "xs" && (
          <span
            className="inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase"
            style={{
              backgroundColor: coverPalette.accent,
              color: "#162032",
            }}
          >
            {coverPalette.badge}
          </span>
        )}
        {size !== "xs" && (
          <span className="opacity-80">
            {book.format === "E-book" ? (
              <Tablet className="h-3.5 w-3.5" />
            ) : book.format === "Audiobook" ? (
              <Headphones className="h-3.5 w-3.5" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" />
            )}
          </span>
        )}
      </div>

      {/* Center title & author */}
      <div className="relative z-10 my-auto pl-1.5">
        <div
          className="h-0.5 w-6 mb-2 rounded-full opacity-80"
          style={{ backgroundColor: coverPalette.accent }}
        />
        <h4
          className={`font-serif font-bold leading-tight line-clamp-3 ${
            size === "lg"
              ? "text-xl sm:text-2xl"
              : size === "md"
                ? "text-sm sm:text-base"
                : size === "sm"
                  ? "text-[10px]"
                  : "text-[7px]"
          }`}
        >
          {book.title}
        </h4>
        {size !== "xs" && (
          <p className="mt-1.5 opacity-80 line-clamp-1 text-[10px] sm:text-xs font-medium">
            {book.author}
          </p>
        )}
      </div>

      {/* Bottom edition & ISBN */}
      {size !== "xs" && size !== "sm" && (
        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-2 pl-1.5 text-[10px] opacity-75">
          <span className="truncate max-w-[60%]">{book.edition}</span>
          <span className="font-mono">{book.isbn13.slice(-4)}</span>
        </div>
      )}
    </div>
  );
}
