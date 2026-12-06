"use client"

import { useRef } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { cn } from "@/lib/utils"

interface BlurTextProps {
  text: string
  className?: string
  as?: "h1" | "h2" | "h3" | "p" | "span"
  delay?: number
}

export function BlurText({
  text,
  className,
  as: Tag = "h1",
  delay = 0,
}: BlurTextProps) {
  const containerRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!containerRef.current) return
      const words = containerRef.current.querySelectorAll(".blur-word")
      gsap.fromTo(
        words,
        {
          opacity: 0,
          y: 18,
          filter: "blur(8px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.75,
          stagger: 0.045,
          delay,
          ease: "power3.out",
        }
      )
    },
    { scope: containerRef }
  )

  const words = text.split(" ")

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={cn("inline-block", className)}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="blur-word inline-block will-change-transform"
        >
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  )
}
