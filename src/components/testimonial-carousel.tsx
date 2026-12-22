"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

const reviews = [
  { quote: "The crochet roses look so lifelike, and the wrapping was almost too beautiful to open. Such a thoughtful keepsake.", name: "Sana M.", place: "Lahore" },
  { quote: "I ordered a jasmine gajra for my sister's mehndi. The delicate stitches and little rose details made it feel so special.", name: "Amna K.", place: "Islamabad" },
  { quote: "The kind of flowers that make someone feel remembered. Every petal was carefully stitched, and the whole experience felt personal.", name: "Noor A.", place: "Karachi" },
];

export function TestimonialCarousel() {
  const [active, setActive] = useState(0);
  const move = useCallback((direction: number) => setActive((index) => (index + direction + reviews.length) % reviews.length), []);

  useEffect(() => {
    const timer = window.setInterval(() => move(1), 6500);
    return () => window.clearInterval(timer);
  }, [move]);

  return <div className="testimonial-carousel">
    <button className="testimonial-arrow" onClick={() => move(-1)} aria-label="Previous customer note"><ArrowLeft size={17} /></button>
    <AnimatePresence mode="wait">
      <motion.figure
        key={active}
        className="testimonial-card"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        onDragEnd={(_, info) => { if (info.offset.x < -55) move(1); else if (info.offset.x > 55) move(-1); }}
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -28 }}
        transition={{ duration: 0.3 }}
      >
        <div className="review-stars" aria-label="5 out of 5 stars">✳ ✳ ✳ ✳ ✳</div>
        <blockquote>“{reviews[active].quote}”</blockquote>
        <figcaption><span>{reviews[active].name}</span><small>{reviews[active].place} · FLOWER LOVER</small></figcaption>
      </motion.figure>
    </AnimatePresence>
    <button className="testimonial-arrow" onClick={() => move(1)} aria-label="Next customer note"><ArrowRight size={17} /></button>
    <div className="testimonial-dots" role="group" aria-label="Choose a customer note">{reviews.map((review, index) => <button key={review.name} className={index === active ? "active" : ""} onClick={() => setActive(index)} aria-label={`Show note ${index + 1}`} />)}</div>
  </div>;
}
