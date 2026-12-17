import { memo } from 'react'
import elephantLogo from '../assets/elephant-logo.png'

export const BrandLogo = memo(function BrandLogo() {
  return (
    <div className="inline-flex items-center gap-2 text-left">
      <img
        src={elephantLogo}
        alt="Elephant in the Boardroom logo"
        className="h-7 w-auto shrink-0 object-contain"
      />
      <div className="min-w-0 leading-tight">
        <div className="text-[9.5px] tracking-[0.02em] text-slate-950 uppercase whitespace-nowrap">
          <span className="font-bold">Elephant</span>{' '}
          <span className="font-normal">in the</span>{' '}
          <span className="font-bold">Boardroom</span>
        </div>
        <div className="mt-0.5 text-[8.5px] font-normal tracking-[0.01em] text-slate-500 whitespace-nowrap">
          We Dance to a Digital Pulse
        </div>
      </div>
    </div>
  )
})
