import * as React from 'react'
import { Loader2, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { deleteMentorComment, updateMentorComment } from '@/data/queries'
import { useToast } from '@/lib/toast'
import { getErrorMessage } from '@/lib/utils'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { MentorComment } from '@/types'

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn('size-3', i < rating ? 'fill-primary text-primary' : 'text-muted-foreground')}
        />
      ))}
    </span>
  )
}

/** One piece of mentor feedback, tinted primary (timeline + review detail). */
export function FeedbackNote({
  comment,
  mentorName,
  editable = false,
  onChanged,
  onDeleted,
}: {
  comment: MentorComment
  mentorName?: string
  /** Show Edit / Delete (the mentor who wrote it). */
  editable?: boolean
  onChanged?: (comment: MentorComment) => void
  onDeleted?: (id: string) => void
}) {
  const { showToast } = useToast()
  const [editing, setEditing] = React.useState(false)
  const [text, setText] = React.useState(comment.comment)
  const [busy, setBusy] = React.useState(false)

  async function handleSave() {
    if (!text.trim()) return
    setBusy(true)
    try {
      const updated = await updateMentorComment(comment.id, text.trim())
      onChanged?.(updated)
      setEditing(false)
      showToast('Feedback updated')
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update feedback'), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this feedback? The student will no longer see it.')) return
    setBusy(true)
    try {
      await deleteMentorComment(comment.id)
      onDeleted?.(comment.id)
      showToast('Feedback deleted')
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete feedback'), 'error')
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-primary">
          Mentor feedback{mentorName ? ` · ${mentorName}` : ''}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {comment.rating && <Stars rating={comment.rating} />}
          {timeAgo(comment.created_at)}
          {comment.updated_at && <span>(edited)</span>}
          {editable && !editing && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setText(comment.comment)
                  setEditing(true)
                }}
                className="font-medium text-primary hover:underline disabled:opacity-50"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="font-medium text-destructive hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
      {editing ? (
        <div className="mt-2 space-y-2">
          <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={busy || !text.trim()} onClick={handleSave}>
              {busy && <Loader2 className="size-3.5 animate-spin" />}
              Save
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-1 text-sm whitespace-pre-line">{comment.comment}</p>
      )}
    </div>
  )
}
