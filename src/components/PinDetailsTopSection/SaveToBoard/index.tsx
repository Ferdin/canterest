import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
    useGetPinSavesQuery,
    useSavePinMutation,
    useUnsavePinMutation,
    type PinOut,
} from "../../../features/pins/pinsApi";
import { useGetMyBoardsQuery } from "../../../features/boards/boardsApi";

type BoardOption = { id: number | null; name: string; cover: string | null };

export default function SaveToBoard({ pinId }: { pinId: PinOut["id"] }) {
    const { data: boards = [], isLoading: boardsLoading, isError: boardsError, refetch: refetchBoards } = useGetMyBoardsQuery();
    const { data: saves = [] } = useGetPinSavesQuery(pinId);
    const [savePin, { isLoading: saving }] = useSavePinMutation();
    const [unsavePin, { isLoading: unsaving }] = useUnsavePinMutation();
    const busy = saving || unsaving;

    const [open, setOpen] = useState(false);
    const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null); // null = Profile
    const [error, setError] = useState<string | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const options: BoardOption[] = [
        { id: null, name: "Profile", cover: null },
        ...boards.map((board) => ({ id: board.id, name: board.name, cover: board.cover_image_url ?? null })),
    ];
    const selected = options.find((option) => option.id === selectedBoardId) ?? options[0];

    const isSavedTo = (boardId: number | null) => saves.some((save) => save.board_id === boardId);
    const selectedSaved = isSavedTo(selectedBoardId);

    const toggleSave = async (boardId: number | null) => {
        setError(null);
        try {
            if (isSavedTo(boardId)) await unsavePin({ pinId, boardId }).unwrap();
            else await savePin({ pinId, boardId }).unwrap();
            refetchBoards();
        } catch {
            setError("Couldn't update your saves. Please try again.");
        }
    };

    // Close on outside click or Escape.
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const thumbnail = (option: BoardOption) =>
        option.cover ? (
            <img src={option.cover} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" crossOrigin="anonymous"/>
        ) : (
            <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                    option.id === null ? "bg-amber-500" : "bg-olive-300"
                }`}
            >
                {option.id === null ? "" : option.name.charAt(0).toUpperCase()}
            </span>
        );

    return (
        <div ref={wrapperRef} className="relative flex items-center gap-2">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-haspopup="true"
                className="flex items-center gap-1 rounded-full px-3 py-2 font-semibold hover:bg-olive-100"
            >
                <span className="max-w-32 truncate">{selected.name}</span>
                <ChevronDown size={18} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            <button
                type="button"
                onClick={() => toggleSave(selectedBoardId)}
                disabled={busy}
                className={`rounded-full px-5 py-3 font-semibold text-white disabled:opacity-60 ${
                    selectedSaved ? "bg-gray-900 hover:bg-gray-700" : "bg-red-600 hover:bg-red-700"
                }`}
            >
                {selectedSaved ? "Saved" : "Save"}
            </button>

            {error && !open && (
                <p role="alert" className="absolute top-full right-0 mt-1 whitespace-nowrap text-xs text-red-600">
                    {error}
                </p>
            )}

            {open && (
                <div className="absolute top-full right-0 z-30 mt-2 w-80 rounded-2xl bg-white p-2 shadow-lg">
                    <p className="px-2 py-2 text-center text-sm font-semibold">Save to board</p>

                    {error && (
                        <p role="alert" className="px-2 pb-2 text-xs text-red-600">
                            {error}
                        </p>
                    )}

                    <ul className="max-h-80 overflow-y-auto">
                        {options.map((option) => {
                            const saved = isSavedTo(option.id);
                            const isSelected = option.id === selectedBoardId;
                            return (
                                <li
                                    key={option.id ?? "profile"}
                                    className={`group flex items-center gap-2 rounded-xl p-2 hover:bg-olive-100 ${
                                        isSelected ? "bg-olive-100" : ""
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedBoardId(option.id);
                                            setOpen(false);
                                        }}
                                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                                    >
                                        {thumbnail(option)}
                                        <span className="truncate font-medium">{option.name}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => toggleSave(option.id)}
                                        disabled={busy}
                                        aria-label={saved ? `Remove from ${option.name}` : `Save to ${option.name}`}
                                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-white transition-opacity disabled:opacity-60 ${
                                            saved
                                                ? "bg-gray-900 hover:bg-gray-700"
                                                : "bg-red-600 opacity-0 group-hover:opacity-100 hover:bg-red-700 focus-visible:opacity-100"
                                        }`}
                                    >
                                        {saved ? "Saved" : "Save"}
                                    </button>
                                </li>
                            );
                        })}

                        {boardsLoading && <li className="px-2 py-3 text-sm text-gray-500">Loading boards…</li>}
                        {boardsError && <li className="px-2 py-3 text-sm text-red-600">Couldn't load your boards.</li>}
                        {!boardsLoading && !boardsError && boards.length === 0 && (
                            <li className="px-2 py-3 text-sm text-gray-500">You don't have any boards yet.</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}