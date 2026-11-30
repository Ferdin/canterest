import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import {
    useGetPinCommentsQuery,
    useGetPinDetailQuery,
    useGetPinsQuery,
    type PinOut,
} from "../../features/pins/pinsApi";
import Loading from "../MiscAnimatedComponents/Loading";
import PinCard from "../PinCard";
import PinDetailsTopSection from "../PinDetailsTopSection";
import { CommentForm, CommentList, CreatorLine, PinActionBar } from "../PinDetails";

const COLUMN_WIDTH = 236;
const GAP = 16;
const ESTIMATED_ASPECT = 1.5; // height / width; used to balance columns

// Tracks an element's size as it changes.
function useElementSize<T extends HTMLElement>(): [RefObject<T | null>, { width: number; height: number }] {
    const ref = useRef<T>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const update = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, size];
}

export default function PinPage() {
    const { pinId } = useParams();
    const id = Number(pinId);
    const isValidId = Number.isInteger(id) && id > 0;
    const navigate = useNavigate();

    const { data: pin, isLoading, isError } = useGetPinDetailQuery(id, { skip: !isValidId });
    const { data: comments = [], isLoading: commentsLoading } = useGetPinCommentsQuery(id, {
        skip: !isValidId,
    });
    const { data: pins = [] } = useGetPinsQuery();
    const otherPins = pins.filter((other) => other.id !== id);

    const commentInputRef = useRef<HTMLInputElement>(null);
    const [commentsOpen, setCommentsOpen] = useState(true);

    const [containerRef, { width: containerWidth }] = useElementSize<HTMLDivElement>();
    const [cardRef, { height: cardHeight }] = useElementSize<HTMLDivElement>();

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [id]);

    const goBack = () => {
        const canGoBack = (window.history.state?.idx ?? 0) > 0;
        if (canGoBack) navigate(-1);
        else navigate("/");
    };

    const focusComment = () => {
        setCommentsOpen(true);
        commentInputRef.current?.focus();
    };

    // ---------- masonry layout ----------

    const columnCount = Math.max(1, Math.floor((containerWidth + GAP) / (COLUMN_WIDTH + GAP)));
    const cardSpan = columnCount >= 6 ? 3 : columnCount >= 4 ? 2 : columnCount;
    const columnWidth = (containerWidth - GAP * (columnCount - 1)) / columnCount;
    const cardWidth = cardSpan * columnWidth + (cardSpan - 1) * GAP;

    // Columns under the card start where the card ends; each pin goes to the shortest column.
    const columns: PinOut[][] = Array.from({ length: columnCount }, () => []);
    const heights = Array.from({ length: columnCount }, (_, i) => (i < cardSpan ? cardHeight + GAP : 0));
    for (const other of otherPins) {
        const shortest = heights.indexOf(Math.min(...heights));
        columns[shortest].push(other);
        heights[shortest] += columnWidth * ESTIMATED_ASPECT + GAP;
    }

    const renderColumn = (column: PinOut[], index: number) => (
        <div key={index} className="flex min-w-0 flex-1 flex-col">
            {column.map((other) => (
                <PinCard key={other.id} pin={other} />
            ))}
        </div>
    );

    // ---------- the pin card ----------

    const renderCard = () => {
        if (isLoading || commentsLoading) {
            return (
                <div className="flex justify-center py-16">
                    <Loading />
                </div>
            );
        }

        if (!isValidId || isError || !pin) {
            return <p className="py-16 text-center text-gray-600">This pin couldn't be found.</p>;
        }

        const canComment = pin.allow_comments !== false;
        const hasComments = comments.length > 0;

        const backButton = (
            <button type="button" onClick={goBack} aria-label="Go back" className="shrink-0 rounded-full p-2 hover:bg-olive-100">
                <ArrowLeft size={28} />
            </button>
        );

        const image = (
            <img
                src={pin.media_url}
                alt={pin.alt_text || pin.title || ""}
                crossOrigin="anonymous"
                className="w-full rounded-2xl bg-gray-100"
            />
        );

        if (hasComments) {
            return (
                <div className="rounded-3xl border border-olive-300 p-4">
                    <div className="grid gap-6 @2xl:grid-cols-2">
                        <div className="flex items-start gap-2">
                            {backButton}
                            <div className="min-w-0 flex-1">{image}</div>
                        </div>

                        <div className="relative @2xl:min-h-96">
                            <div className="flex flex-col @2xl:absolute @2xl:inset-0">
                                <div className="flex items-center justify-between gap-2">
                                    <PinActionBar pin={pin} onCommentClick={focusComment} />
                                    <PinDetailsTopSection pinId={pin.id} />
                                </div>

                                <div className="mt-4 border-b border-olive-300 pb-4">
                                    <CreatorLine user={pin.creator} label="Created by" />
                                    {pin.title && <h1 className="mt-3 text-xl font-semibold">{pin.title}</h1>}
                                    {pin.description && <p className="mt-1 text-sm text-gray-700">{pin.description}</p>}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setCommentsOpen((open) => !open)}
                                    aria-expanded={commentsOpen}
                                    className="flex items-center justify-between py-4 font-semibold"
                                >
                                    {comments.length === 1 ? "1 Comment" : `${comments.length} Comments`}
                                    <ChevronDown
                                        size={22}
                                        className={`transition-transform ${commentsOpen ? "" : "-rotate-90"}`}
                                    />
                                </button>

                                <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                                    {commentsOpen && <CommentList comments={comments} />}
                                </div>

                                {canComment && (
                                    <CommentForm pinId={pin.id} inputRef={commentInputRef} className="pt-4" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="rounded-3xl border border-olive-300 p-4">
                <div className="flex items-center gap-2">
                    {backButton}
                    <PinActionBar pin={pin} onCommentClick={focusComment} />
                    <div className="ml-auto">
                        <PinDetailsTopSection pinId={pin.id} />
                    </div>
                </div>

                <div className="mx-auto mt-4 flex w-full max-w-xs flex-col gap-3">
                    {image}
                    <CreatorLine user={pin.creator} />
                    {canComment && <CommentForm pinId={pin.id} inputRef={commentInputRef} />}
                </div>
            </div>
        );
    };

    return (
        <div className="px-4 py-4">
            <div ref={containerRef} className="flex items-start" style={{ gap: GAP }}>
                {/* Card at the top left, with its own columns underneath */}
                <div className="flex shrink-0 flex-col" style={{ width: containerWidth ? cardWidth : "100%", gap: GAP }}>
                    <div ref={cardRef} className="@container">
                        {renderCard()}
                    </div>
                    {containerWidth > 0 && (
                        <div className="flex" style={{ gap: GAP }}>
                            {columns.slice(0, cardSpan).map(renderColumn)}
                        </div>
                    )}
                </div>

                {/* Full-height columns beside the card */}
                {containerWidth > 0 && columns.slice(cardSpan).map((column, i) => renderColumn(column, cardSpan + i))}
            </div>
        </div>
    );
}