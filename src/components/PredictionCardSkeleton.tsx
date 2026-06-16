export default function PredictionCardSkeleton() {
  return (
    <div className="border border-border bg-surface p-4 animate-pulse">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 bg-border" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-24 bg-border" />
          <div className="h-2 w-16 bg-border" />
        </div>
      </div>
      <div className="h-3 w-20 bg-border mb-2" />
      <div className="h-5 w-32 bg-border mb-3" />
      <div className="space-y-1.5 mb-3">
        <div className="h-2.5 w-full bg-border" />
        <div className="h-2.5 w-3/4 bg-border" />
        <div className="h-2.5 w-1/2 bg-border" />
      </div>
      <div className="flex gap-1 mb-3">
        <div className="h-4 w-14 bg-border" />
        <div className="h-4 w-14 bg-border" />
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3 mt-2">
        <div className="flex gap-3">
          <div className="h-3 w-12 bg-border" />
          <div className="h-3 w-12 bg-border" />
        </div>
        <div className="h-3 w-16 bg-border" />
      </div>
    </div>
  )
}
