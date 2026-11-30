import { useState, type FormEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, MoreHorizontal, SendHorizontal, Upload } from "lucide-react";
import {
    useAddCommentMutation,
    useToggleLikeMutation,
    type CommentOut,
    type PinDetail,
    type PinUser,
} from "../../features/pins/pinsApi";

const iconButton = "rounded-full p-2 hover:bg-olive-100";

export function Avatar({ user, size = 32 }: { user: PinUser; size?: number }) {
    return user.avatar_url ? (
        <img
            src={user.avatar_url}
            alt=""
            className="shrink-0 rounded-full object-cover"
            style={{ width: size, height: size }}
        />
    ) : (
        <span
            className="flex shrink-0 items-center justify-center rounded-full bg-olive-300 text-xs font-semibold"
            style={{ width: size, height: size }}
        >
            {user.username.charAt(0).toUpperCase()}
        </span>
    );
}

export function PinActionBar({ pin, onCommentClick }: { pin: PinDetail; onCommentClick: () => void }) {
    const [toggleLike] = useToggleLikeMutation();
    const [copied, setCopied] = useState(false);

    const share = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: pin.title ?? "Pin", url });
            } else {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
            }
        } catch {
            // Share sheet dismissed: nothing to do.
        }
    };

    return (
        <div className="flex items-center gap-1">
            <button
                type="button"
                onClick={() => toggleLike({ pinId: pin.id, liked: pin.liked_by_me })}
                aria-pressed={pin.liked_by_me}
                aria-label={pin.liked_by_me ? "Unlike" : "Like"}
                className="flex items-center gap-1.5 rounded-full p-2 hover:bg-olive-100"
            >
                <Heart size={24} className={pin.liked_by_me ? "fill-red-500 text-red-500" : ""} />
                <span className="text-sm font-semibold">{pin.like_count}</span>
            </button>

            {pin.allow_comments !== false && (
                <button type="button" onClick={onCommentClick} aria-label="Comment" className={iconButton}>
                    <MessageCircle size={24} />
                </button>
            )}

            <button
                type="button"
                onClick={share}
                aria-label={copied ? "Link copied" : "Share"}
                title={copied ? "Link copied" : "Share"}
                className={iconButton}
            >
                <Upload size={24} />
            </button>

            <button type="button" aria-label="More options" className={iconButton}>
                <MoreHorizontal size={24} />
            </button>
        </div>
    );
}

export function CreatorLine({ user, label }: { user: PinUser; label?: string }) {
    return (
        <div className="flex items-center gap-2 text-sm">
            {label && <span>{label}</span>}
            <Link to={`/${user.username}`} className="flex items-center gap-2 font-semibold hover:underline">
                <Avatar user={user} size={28} />
                {user.username}
            </Link>
        </div>
    );
}

export function CommentList({ comments }: { comments: CommentOut[] }) {
    return (
        <ul className="flex flex-col gap-4">
            {comments.map((comment) => (
                <li key={comment.id} className="flex gap-3">
                    <Avatar user={comment.author} size={32} />
                    <div className="min-w-0">
                        <p className="text-sm wrap-break-word">
                            <Link to={`/${comment.author.username}`} className="mr-1 font-semibold hover:underline">
                                {comment.author.username}
                            </Link>
                            {comment.body}
                        </p>
                        <time dateTime={comment.created_at} className="text-xs text-gray-500">
                            {new Date(comment.created_at).toLocaleDateString()}
                        </time>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function CommentForm({
    pinId,
    inputRef,
    className = "",
}: {
    pinId: PinDetail["id"];
    inputRef?: RefObject<HTMLInputElement | null>;
    className?: string;
}) {
    const [addComment, { isLoading: posting }] = useAddCommentMutation();
    const [draft, setDraft] = useState("");
    const [error, setError] = useState<string | null>(null);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const body = draft.trim();
        if (!body) return;

        setError(null);
        try {
            await addComment({ pinId, body }).unwrap();
            setDraft("");
        } catch {
            setError("Couldn't post your comment. Please try again.");
        }
    };

    return (
        <form onSubmit={submit} className={`flex flex-col gap-1 ${className}`}>
            <div className="flex items-center gap-2 rounded-2xl border border-olive-300 px-4 py-2.5">
                <input
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Add a comment"
                    aria-label="Add a comment"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                <button
                    type="submit"
                    disabled={posting || !draft.trim()}
                    aria-label="Post comment"
                    className="rounded-full p-1 hover:bg-olive-100 disabled:opacity-40"
                >
                    <SendHorizontal size={18} />
                </button>
            </div>
            {error && (
                <p role="alert" className="px-3 text-xs text-red-600">
                    {error}
                </p>
            )}
        </form>
    );
}