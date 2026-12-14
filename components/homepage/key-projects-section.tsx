"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, Variants } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { ChevronRight, Image as ImageIcon } from "lucide-react";

interface KeyProject {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  order?: number;
  createdAt?: any;
  updatedAt?: any;
}

/* =========================
   Animation Variants
========================= */

const headerVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const listVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

/* =========================
   Skeleton loader
========================= */

function KeyProjectsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center animate-pulse">
      <div className="w-full aspect-[4/3] bg-gray-100" />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "p-5 md:p-6 flex items-start gap-4 border",
              i === 0 ? "bg-blue-50 border-blue-200" : "border-transparent",
            )}
          >
            <div className="w-7 h-7 bg-gray-200 shrink-0" />
            <div className="flex-1 space-y-3 pt-1">
              <div className="h-5 bg-gray-100 w-2/3" />
              {i === 0 && <div className="h-4 bg-gray-100 w-full" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface KeyProjectsSectionProps {
  className?: string;
}

export function KeyProjectsSection({ className }: KeyProjectsSectionProps) {
  const [projects, setProjects] = useState<KeyProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = collection(db, "buildchemKeyProjects");
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as KeyProject[];

      // Keep this in sync with the order set in the admin CMS so the
      // sequence on the live site always matches what was arranged there.
      projectsData.sort((a, b) => {
        const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        const createdA = a.createdAt?.toMillis?.() ?? 0;
        const createdB = b.createdAt?.toMillis?.() ?? 0;
        return createdA - createdB;
      });

      setProjects(projectsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const activeProject = projects[activeIndex];

  const goPrev = () =>
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : projects.length - 1));
  const goNext = () =>
    setActiveIndex((prev) => (prev < projects.length - 1 ? prev + 1 : 0));

  // Keyboard navigation: up/down arrows move through the list when the
  // list itself (or a row inside it) has focus.
  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      goPrev();
    }
  };

  // When the active project changes, keep its row visible within the
  // scrollable list (useful if the list ever exceeds viewport height).
  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  return (
    <section
      className={cn(
        "w-full bg-white py-24 border-b border-gray-200/50",
        className,
      )}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={headerVariants}
          className="flex flex-col gap-4 max-w-[560px] mb-12"
        >
          <div className="flex items-center gap-3 px-4 py-2 border border-gray-300 w-fit">
            <div className="w-2.5 h-2.5 bg-[#004AAD]" />
            <span className="text-sm font-medium text-gray-600 tracking-wide">
              Projects
            </span>
          </div>

          <h2 className="text-balance text-gray-900 text-4xl md:text-5xl font-normal leading-[1.1] tracking-tight">
            {"Key Projects"
              .split(" ")
              .map((word, i) => (
                <motion.span
                  key={i}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { filter: "blur(10px)", opacity: 0 }
                  }
                  whileInView={{ filter: "blur(0px)", opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.4,
                    delay: i * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block mr-[0.25em]"
                >
                  {word}
                </motion.span>
              ))}
          </h2>
          <p className="text-balance text-gray-600 text-base leading-relaxed">
            Explore landmark infrastructure projects built to deliver lasting
            performance, reliability, and impact.
          </p>
        </motion.div>

        {/* Body */}
        {loading ? (
          <KeyProjectsSkeleton />
        ) : projects.length === 0 ? (
          <div className="text-center py-16 text-gray-500 flex flex-col items-center gap-3">
            <ImageIcon className="w-8 h-8 text-gray-300" />
            <p>No projects to display yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center min-h-[400px]">
            {/* Left: project image */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-200">
              <AnimatePresence mode="wait">
                {activeProject?.imageUrl ? (
                  <motion.img
                    key={activeProject.id}
                    src={activeProject.imageUrl}
                    alt={activeProject.title}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 1.05 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.98 }
                    }
                    transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <motion.div
                    key={activeProject?.id ?? "empty"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm"
                  >
                    No preview available
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />

              <div className="absolute bottom-4 left-4 right-4 h-1 flex gap-2">
                {projects.map((project, index) => (
                  <div
                    key={project.id}
                    className="h-full flex-1 overflow-hidden bg-white/50"
                  >
                    {index <= activeIndex && (
                      <motion.div
                        className="h-full bg-[#004AAD]"
                        initial={false}
                        animate={{ width: "100%" }}
                        transition={{ duration: 0.25 }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: interactive project list */}
            <motion.div
              ref={listRef}
              variants={listVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              onKeyDown={handleListKeyDown}
              className="flex flex-col gap-3 md:gap-4"
            >
              {projects.map((project, index) => {
                const isActive = index === activeIndex;
                return (
                  <motion.button
                    key={project.id}
                    type="button"
                    data-index={index}
                    variants={rowVariants}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    aria-current={isActive}
                    whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(
                      "group relative w-full text-left p-5 md:p-6 border transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#004AAD] focus-visible:ring-offset-2",
                      isActive
                        ? "bg-[#004AAD]/[0.06] border-[#004AAD]/25"
                        : "bg-transparent border-transparent hover:bg-gray-50",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          "mt-1 w-7 h-7 flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 transition-colors duration-300",
                          isActive
                            ? "bg-[#004AAD] text-white"
                            : "bg-gray-200 text-gray-500",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="flex-1 min-w-0 space-y-1">
                        <h3
                          className={cn(
                            "text-lg md:text-xl font-medium leading-snug transition-colors duration-300",
                            isActive ? "text-gray-900" : "text-gray-600",
                          )}
                        >
                          {project.title}
                        </h3>

                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.p
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="text-gray-600 text-base leading-relaxed overflow-hidden"
                            >
                              {project.description}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      <ChevronRight
                        aria-hidden="true"
                        className={cn(
                          "mt-1 w-5 h-5 shrink-0 text-gray-400 transition-all duration-300",
                          isActive
                            ? "translate-x-0 opacity-100"
                            : "-translate-x-2 opacity-0",
                        )}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}