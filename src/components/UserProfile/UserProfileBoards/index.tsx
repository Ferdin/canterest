import { useState } from "react";
import { useParams } from "react-router-dom";
import { Pencil } from "lucide-react";
import { useAppSelector } from "../../../app/hooks";
import { useGetBoardsByUsernameQuery } from "../../../features/boards/boardsApi";
import type { Board } from "../../../features/boards/types";
import Loading from "../../MiscAnimatedComponents/Loading";
import EditBoardModal from "../EditBoardModal";

function CoverTile({ src, className = "" }: { src?: string; className?: string }) {
    return (
        <div className={`relative min-h-0 overflow-hidden bg-olive-200 ${className}`}>
            {src && (
                <img
                    src={src}
                    alt=""
                    loading="lazy"
                    crossOrigin="anonymous"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            )}
        </div>
    );
}

export default function UserProfileBoards() {
    const { username } = useParams<{ username: string }>();
    const { data: boards, isLoading } = useGetBoardsByUsernameQuery(username!, { skip: !username });
    const currentUsername = useAppSelector((state) => state.auth.user?.username);
    const isOwner = !!username && username === currentUsername;

    const [editingBoard, setEditingBoard] = useState<Board | null>(null);

    if (isLoading) return <Loading />;

    return (
        <div className="mt-10 w-full px-8">
            {boards?.length === 0 && <p className="text-center text-gray-500">No boards yet.</p>}

            {boards && boards.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {boards.map((board) => {
                        const [first, second, third] = board.cover_images ?? [];
                        return (
                            <div key={board.id} className="group min-w-0">
                                <div className="flex aspect-3/2 w-full gap-px overflow-hidden rounded-xl bg-white">
                                    {/* Newest pin */}
                                    <CoverTile src={first} className="flex-2" />

                                    <div className="flex min-h-0 flex-1 flex-col gap-px">
                                        {/* Second newest */}
                                        <CoverTile src={second} className="flex-1" />

                                        {/* Third newest, with the edit button over it */}
                                        <div className="relative min-h-0 flex-1">
                                            <CoverTile src={third} className="h-full" />
                                            {isOwner && (
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingBoard(board)}
                                                    aria-label={`Edit ${board.name}`}
                                                    className="absolute inset-0 m-auto h-8 w-8 rounded-full bg-white p-2 opacity-0 shadow transition-opacity group-hover:opacity-100 hover:bg-olive-100 focus-visible:opacity-100"
                                                >
                                                    <Pencil className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <h3 className="truncate font-semibold">{board.name}</h3>
                                    {board.description && (
                                        <p className="line-clamp-2 text-sm text-gray-500">{board.description}</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editingBoard && <EditBoardModal board={editingBoard} onClose={() => setEditingBoard(null)} />}
        </div>
    );
}