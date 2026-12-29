'use client';

import { SendHorizontal } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Avatar, Skeleton, StateMessage } from '@/components/ui/display';
import { TextAreaField } from '@/components/ui/field';
import { formatDateTime } from '@/lib/format';
import { type Comment, roleLabels } from '@/lib/types';
import { useCommentActions, useComments } from './queries';

const MAX_LENGTH = 2000;
const showError = (error: Error) => void toast.error(error.message);

export function Comments({ taskId, count }: { taskId: number; count: number }) {
  const comments = useComments(taskId);
  const actions = useCommentActions(taskId);
  const items = comments.data?.pages.flatMap((page) => page.data) ?? [];

  /** New comments are at the end, so load up to there before showing it. */
  async function showNewest() {
    await comments.refetch();
    let hasMore = true;
    while (hasMore) {
      const { hasNextPage, isError } = await comments.fetchNextPage();
      hasMore = hasNextPage && !isError;
    }
  }

  return (
    <section aria-label="Comments" className="flex flex-col gap-4">
      <h2 className="text-headline-md">Comments ({count})</h2>

      {comments.isError ? (
        <StateMessage
          alert
          title="Comments couldn't be loaded"
          text={comments.error.message}
          action={{ label: 'Try again', onClick: () => void comments.refetch() }}
        />
      ) : comments.isPending ? (
        <div role="status" className="rounded-lg border border-border bg-surface p-6">
          <span className="sr-only">Loading comments</span>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-3 h-4 w-3/4" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-muted">No comments yet. Write the first one below.</p>
      ) : (
        <div className="rounded-lg border border-border bg-surface">
          <ul className="divide-y divide-border">
            {items.map((comment) => (
              <CommentItem key={comment.id} comment={comment} actions={actions} />
            ))}
          </ul>
          {comments.hasNextPage && (
            <div className="border-t border-border p-4 text-center">
              <Button
                variant="secondary"
                loading={comments.isFetchingNextPage}
                onClick={() => void comments.fetchNextPage()}
              >
                Show more comments
              </Button>
            </div>
          )}
        </div>
      )}

      <Composer
        pending={actions.add.isPending}
        onSubmit={async (body) => {
          await actions.add.mutateAsync(body);
          await showNewest();
        }}
      />
    </section>
  );
}

function Composer(props: {
  pending: boolean;
  onSubmit: (body: string) => Promise<void>;
}) {
  const [body, setBody] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text || props.pending) return;
    try {
      await props.onSubmit(text);
      setBody('');
      toast.success('Comment added');
    } catch (error) {
      showError(error as Error);
    }
  }

  // One form for both layouts: a card on desktop, a bar fixed to the bottom on phones.
  return (
    <form
      onSubmit={submit}
      className="fixed inset-x-0 bottom-0 z-10 flex items-end gap-2 border-t border-border bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:flex-col md:items-stretch md:gap-4 md:rounded-lg md:border md:p-6"
    >
      <label htmlFor="new-comment" className="sr-only text-label-md md:not-sr-only">
        Add a comment
      </label>
      <textarea
        id="new-comment"
        rows={1}
        maxLength={MAX_LENGTH}
        placeholder="Write a comment…"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        className="field-sizing-content max-h-32 min-h-11 flex-1 rounded-md border border-outline px-3 py-2 text-body-lg placeholder:text-muted md:max-h-80 md:min-h-[86px] md:text-body-md"
      />
      <Button
        type="submit"
        loading={props.pending}
        disabled={!body.trim()}
        aria-label="Add comment"
        className="shrink-0 px-3 md:self-end md:px-4"
      >
        {!props.pending && (
          <SendHorizontal size={20} strokeWidth={1.5} aria-hidden className="md:hidden" />
        )}
        <span className="hidden md:inline">Add comment</span>
      </Button>
    </form>
  );
}

function CommentItem(props: {
  comment: Comment;
  actions: ReturnType<typeof useCommentActions>;
}) {
  const { comment, actions } = props;
  const { author } = comment;
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view');
  const [draft, setDraft] = useState(comment.body);
  const close = () => setMode('view');
  const edited = comment.updatedAt !== comment.createdAt;
  const textButton = 'rounded-sm py-1 text-label-sm hover:underline';

  return (
    <li className="p-4 md:p-6">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Avatar name={author.name} />
        <span className="text-label-md">{author.name}</span>
        <span className="text-label-sm text-muted">{roleLabels[author.role]}</span>
        <time
          dateTime={comment.createdAt}
          className="ml-auto text-label-sm text-muted tabular-nums"
        >
          {formatDateTime(comment.createdAt)}
          {edited && ' · Edited'}
        </time>
      </div>

      <div className="mt-2 md:ml-10">
        {mode === 'edit' ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              actions.edit.mutate(
                { id: comment.id, body: draft.trim() },
                { onSuccess: close, onError: showError },
              );
            }}
          >
            <TextAreaField
              label="Edit comment"
              autoFocus
              maxLength={MAX_LENGTH}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={actions.edit.isPending}
                disabled={!draft.trim()}
              >
                Save changes
              </Button>
            </div>
          </form>
        ) : (
          <>
            <p className="max-w-[640px] text-body-lg break-words whitespace-pre-wrap">
              {comment.body}
            </p>
            {comment.permissions.canChange && (
              <div className="mt-1 flex gap-4">
                <button
                  type="button"
                  className={`${textButton} text-primary`}
                  onClick={() => {
                    setDraft(comment.body);
                    setMode('edit');
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={`${textButton} text-error`}
                  onClick={() => setMode('delete')}
                >
                  Delete
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {mode === 'delete' && (
        <ConfirmDialog
          title="Delete this comment?"
          description="Your comment will be permanently deleted."
          confirmLabel="Delete comment"
          loading={actions.remove.isPending}
          onClose={close}
          onConfirm={() =>
            actions.remove.mutate(comment.id, {
              onSuccess: () => toast.success('Comment deleted'),
              onError: showError,
            })
          }
        />
      )}
    </li>
  );
}
