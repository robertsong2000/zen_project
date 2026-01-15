export default function Footer() {
  return (
    <footer className="bg-zen-paper-warm border-t border-zen-ink-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-zen-ink-800 flex items-center justify-center">
              <span className="text-zen-paper text-sm font-heading">禅</span>
            </div>
            <span className="text-sm text-zen-ink-500">
              禅心静室 - 在忙碌中找到宁静
            </span>
          </div>
          
          <div className="flex items-center space-x-6 text-sm text-zen-ink-400">
            <span>静心 · 觉察 · 成长</span>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-zen-ink-100 text-center text-xs text-zen-ink-400">
          <p>愿你在每一次呼吸中，找到内心的宁静</p>
        </div>
      </div>
    </footer>
  )
}
