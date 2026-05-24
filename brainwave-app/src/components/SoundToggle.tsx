import { Volume2, VolumeX } from 'lucide-react'
import { useSound } from '../audio'

export default function SoundToggle() {
  const { enabled, toggleSound, play } = useSound()

  return (
    <button
      type="button"
      onClick={() => {
        if (enabled) toggleSound()
        else {
          toggleSound()
          play('click')
        }
      }}
      aria-label={enabled ? '효과음 끄기' : '효과음 켜기'}
      className="hidden md:flex fixed top-14 right-4 z-50 items-center gap-2 px-3 py-2 rounded-xl border border-[#ede5f8] dark:border-[#3d3558] bg-white/85 dark:bg-[#1a1625]/90 text-[#6d5a8a] dark:text-[#c4b5dc] text-xs font-semibold shadow-md backdrop-blur-sm hover:bg-[#f4f0ff] dark:hover:bg-[#2a2438] transition-colors"
    >
      {enabled ? (
        <Volume2 className="w-4 h-4 text-[#8b68d4]" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#9d8ab8]" />
      )}
      {enabled ? '소리 켬' : '소리 끔'}
    </button>
  )
}
