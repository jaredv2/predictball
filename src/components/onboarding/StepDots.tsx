export default function StepDots({ current, total = 3 }: { current: number; total?: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1
        const isActive = step === current
        const isDone = step < current
        return (
          <div
            key={step}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              isActive || isDone ? 'bg-primary' : 'bg-[#333]'
            }`}
          />
        )
      })}
    </div>
  )
}
