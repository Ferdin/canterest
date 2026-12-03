import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
    useDeleteBoardMutation,
    useUpdateBoardMutation,
} from "../../../features/boards/boardsApi";
import type { Board } from "../../../features/boards/types";

export default function EditBoardModal({ board, onClose }: { board: Board; onClose: () => void }) {
    const [updateBoard, { isLoading: saving }] = useUpdateBoardMutation();
    const [deleteBoard, { isLoading: deleting }] = useDeleteBoardMutation();

    const [name, setName] = useState(board.name);
    const [description, setDescription] = useState(board.description ?? "");
    const [isSecret, setIsSecret] = useState(board.is_secret);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const save = async (event: FormEvent) => {
        event.preventDefault();
        if (!name.trim()) return;
        setError(null);
        try {
            await updateBoard({
                id: board.id,
                name: name.trim(),
                description: description.trim() || null,
                is_secret: isSecret,
            }).unwrap();
            onClose();
        } catch {
            setError("Couldn't save your changes. Please try again.");
        }
    };

    const remove = async () => {
        setError(null);
        try {
            await deleteBoard(board.id).unwrap();
            onClose();
        } catch {
            setError("Couldn't delete this board. Please try again.");
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onPointerDown={(event) => {
                if (event.target === event.currentTarget) onClose(); // click on the backdrop
            }}
        >
            <form
                onSubmit={save}
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-board-title"
                className="flex w-full max-w-md flex-col gap-5 rounded-3xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <h2 id="edit-board-title" className="text-xl font-semibold">Edit your board</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-olive-100">
                        <X size={20} />
                    </button>
                </div>

                <label className="flex flex-col gap-1 text-sm">
                    Name
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                        className="rounded-xl border border-olive-300 px-3 py-2 text-base"
                    />
                </label>

                <label className="flex flex-col gap-1 text-sm">
                    Description
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="What's your board about?"
                        className="resize-none rounded-xl border border-olive-300 px-3 py-2 text-base"
                    />
                </label>

                <label className="flex items-center gap-3 text-sm">
                    <input type="checkbox" checked={isSecret} onChange={(e) => setIsSecret(e.target.checked)} />
                    Keep this board secret
                </label>

                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

                <div className="flex items-center justify-between gap-2">
                    {confirmingDelete ? (
                        <div className="flex items-center gap-2">
                            <span className="text-sm">Delete this board?</span>
                            <button
                                type="button"
                                onClick={remove}
                                disabled={deleting}
                                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                                Delete
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfirmingDelete(false)}
                                className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-olive-100"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setConfirmingDelete(true)}
                            className="rounded-full px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                            Delete board
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={saving || !name.trim()}
                        className="rounded-full bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                        Done
                    </button>
                </div>
            </form>
        </div>
    );
}