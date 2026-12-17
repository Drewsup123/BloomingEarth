import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import './BotanicalLineArt.css'

type BotanicalLineArtProps = {
  active?: boolean
}

export function BotanicalLineArt({ active = true }: BotanicalLineArtProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const paths = Array.from(svg.querySelectorAll('path'))

    paths.forEach((path) => {
      const length = path.getTotalLength()
      path.style.strokeDasharray = `${length}`
      path.style.strokeDashoffset = reducedMotion || !active ? '0' : `${length}`
    })

    if (reducedMotion || !active) return

    const frame = requestAnimationFrame(() => {
      paths.forEach((path, index) => {
        path.style.transition = `stroke-dashoffset 1.8s cubic-bezier(0.22, 1, 0.36, 1) ${
          0.25 + index * 0.12
        }s`
        path.style.strokeDashoffset = '0'
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [active, reducedMotion])

  return (
    <svg
      ref={svgRef}
      className="botanical-line-art"
      viewBox="0 0 800 900"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M420 820C390 700 360 610 410 520C460 430 520 390 560 300C590 235 575 160 540 110"
        stroke="url(#goldStroke)"
        strokeWidth="1.25"
      />
      <path
        d="M540 110C560 150 600 175 650 170M540 110C500 145 470 140 445 115"
        stroke="url(#goldStroke)"
        strokeWidth="1.1"
      />
      <path
        d="M410 520C350 500 300 520 250 570C210 610 170 700 150 780"
        stroke="url(#sageStroke)"
        strokeWidth="1.15"
      />
      <path
        d="M250 570C230 540 190 530 160 545M250 570C280 600 295 640 290 685"
        stroke="url(#sageStroke)"
        strokeWidth="1"
      />
      <path
        d="M560 300C620 320 680 290 730 230C760 190 775 140 770 95"
        stroke="url(#goldStroke)"
        strokeWidth="1.1"
      />
      <path
        d="M620 480C670 450 720 460 760 510C790 550 795 620 780 680"
        stroke="url(#sageStroke)"
        strokeWidth="1.05"
      />
      <path
        d="M480 640C530 610 590 620 640 670C675 705 690 760 685 810"
        stroke="url(#goldStroke)"
        strokeWidth="1"
      />
      <path
        d="M360 400C320 360 270 345 220 360C170 375 130 420 115 470"
        stroke="url(#sageStroke)"
        strokeWidth="1.05"
      />
      <path
        d="M500 200C470 230 480 270 515 295C545 316 590 315 620 290"
        stroke="url(#goldStroke)"
        strokeWidth="0.95"
      />
      <defs>
        <linearGradient id="goldStroke" x1="0" y1="0" x2="800" y2="900">
          <stop stopColor="#d4af37" stopOpacity="0.2" />
          <stop offset="0.45" stopColor="#d4af37" stopOpacity="0.85" />
          <stop offset="1" stopColor="#c4a35a" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="sageStroke" x1="800" y1="0" x2="0" y2="900">
          <stop stopColor="#8a9a5b" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#8a9a5b" stopOpacity="0.75" />
          <stop offset="1" stopColor="#8a9a5b" stopOpacity="0.25" />
        </linearGradient>
      </defs>
    </svg>
  )
}
