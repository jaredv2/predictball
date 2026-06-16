export default function StepHowItWorks() {
  const items = [
    { icon: '\uD83C\uDFAF', title: 'Make predictions', desc: 'Pick WC 2026 matches before kickoff and call the result' },
    { icon: '\u270D\uFE0F', title: 'Write your reasoning', desc: 'Why will Morocco upset Spain? The community votes on your insight' },
    { icon: '\u2B50', title: 'Build your reputation', desc: 'Every correct call earns points. Upset calls earn double. Be the best analyst of WC 2026' },
    { icon: '\uD83D\uDD25', title: 'No money. Pure football.', desc: 'Prove you know the game better than everyone else' },
  ]

  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-4xl mb-3">{'\uD83C\uDFC6'}</div>
      <h2 className="text-lg font-bold mb-1">You're all set</h2>
      <p className="text-xs text-text-secondary mb-6">Here's how it works:</p>

      <div className="w-full space-y-2">
        {items.map((item) => (
          <div key={item.title} className="border border-border bg-bg p-3 flex items-start gap-3 text-left">
            <span className="text-xl shrink-0 mt-0.5">{item.icon}</span>
            <div>
              <div className="text-sm font-semibold">{item.title}</div>
              <div className="text-xs text-text-secondary">{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
