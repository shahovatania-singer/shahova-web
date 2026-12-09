"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { SpringOptions } from "framer-motion";

type StarsBackgroundProps = React.ComponentProps<"div"> & {
  factor?: number;
  speed?: number;
  transition?: SpringOptions; // kept for prop compatibility, though canvas uses simple easing
  starColor?: string;
};

// The number of stars follows the viewport's area, so the sky has the same
// density on every screen: 1200 stars on a 1440×900 laptop viewport, about 300
// on a 390×844 phone. Change the density here, not the count.
const STARS_PER_PX = 1200 / (1440 * 900);
// Ceiling for very large viewports: each star is a draw call on every frame.
const MAX_STARS = 2400;
// One star in six is the larger, faster kind.
const LARGE_STAR_SHARE = 1 / 6;

type Star = {
  x: number;
  y: number;
  size: number;
  speedY: number;
  opacity: number;
};

export function StarsBackground({
  children,
  className,
  factor = 0.05,
  speed = 70,
  transition,
  starColor = "#eae9e9ff",
  ...props
}: StarsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    const stars: Star[] = [];

    const makeStar = (x: number, y: number): Star => {
      const size = Math.random() < LARGE_STAR_SHARE ? 2 : 1;
      return {
        x,
        y,
        size,
        // Larger stars drift faster (parallax depth); `speed` slows the whole field.
        speedY: (size === 1 ? 0.2 : 0.4) * (50 / speed),
        opacity: Math.random() * 0.8 + 0.2,
      };
    };

    const removeStarAt = (i: number) => {
      stars[i] = stars[stars.length - 1];
      stars.pop();
    };

    // Sizes the canvas to the viewport and keeps the star count in step with
    // its area. On a resize, stars left outside the canvas are dropped and new
    // ones go only into the area just uncovered, so the stars already on screen
    // neither jump nor pop. That matters on phones, where the browser toolbar
    // changes the viewport height as the page scrolls.
    const fitToViewport = () => {
      const prevWidth = width;
      const prevHeight = height;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      const area = width * height;
      const target = Math.min(MAX_STARS, Math.round(area * STARS_PER_PX));
      const density = area > 0 ? target / area : 0;

      for (let i = stars.length - 1; i >= 0; i--) {
        if (stars[i].x >= width || stars[i].y >= height) removeStarAt(i);
      }

      // The uncovered area is a strip to the right of the old canvas plus a
      // strip below it. On the first call that is the whole canvas.
      const keptWidth = Math.min(prevWidth, width);
      const keptHeight = Math.min(prevHeight, height);
      const rightArea = (width - keptWidth) * height;
      const bottomArea = keptWidth * (height - keptHeight);
      const newStars = Math.round((rightArea + bottomArea) * density);
      for (let i = 0; i < newStars; i++) {
        stars.push(
          Math.random() * (rightArea + bottomArea) < rightArea
            ? makeStar(
                keptWidth + Math.random() * (width - keptWidth),
                Math.random() * height,
              )
            : makeStar(
                Math.random() * keptWidth,
                keptHeight + Math.random() * (height - keptHeight),
              ),
        );
      }

      // Rounding, or crossing MAX_STARS, can leave the count a little off.
      while (stars.length > target) {
        removeStarAt(Math.floor(Math.random() * stars.length));
      }
      while (stars.length < target) {
        stars.push(makeStar(Math.random() * width, Math.random() * height));
      }
    };
    fitToViewport();
    window.addEventListener("resize", fitToViewport);

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const centerX = width / 2;
      const centerY = height / 2;
      targetMouseX = -(e.clientX - centerX) * factor;
      targetMouseY = -(e.clientY - centerY) * factor;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const render = () => {
      // Smoothly interpolate mouse position (spring-like ease)
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Draw background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Draw stars
      ctx.fillStyle = starColor;
      stars.forEach((star) => {
        // Stars drift upward and come back in at the bottom.
        star.y -= star.speedY;

        if (star.y < 0) {
          star.y = height;
          star.x = Math.random() * width;
        }

        const parallaxX = mouseX * (star.size * 0.5);
        const parallaxY = mouseY * (star.size * 0.5);

        let drawX = star.x + parallaxX;
        let drawY = star.y + parallaxY;

        // Screen wrapping for parallax
        if (drawX < 0) drawX += width;
        if (drawX > width) drawX -= width;
        if (drawY < 0) drawY += height;
        if (drawY > height) drawY -= height;

        ctx.globalAlpha = star.opacity;
        ctx.beginPath();
        ctx.arc(drawX, drawY, star.size / 2, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", fitToViewport);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [factor, speed, starColor]);

  return (
    <div
      data-slot="stars-background"
      className={cn(
        "relative w-full h-full min-h-screen overflow-hidden bg-black",
        className,
      )}
      {...props}
    >
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
        style={{ width: "100%", height: "100%" }}
      />
      <div className="relative z-10 w-full h-full flex flex-col">
        {children}
      </div>
    </div>
  );
}
