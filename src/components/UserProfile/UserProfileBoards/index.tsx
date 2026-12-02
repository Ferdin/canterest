// components/UserProfile/UserProfileBoards.tsx
import { useParams } from "react-router-dom";
import { useGetBoardsByUsernameQuery } from "../../../features/boards/boardsApi";
import Loading from "../../MiscAnimatedComponents/Loading";


export default function UserProfileBoards() {
    const { username } = useParams<{ username: string }>();
    const { data: boards, isLoading } = useGetBoardsByUsernameQuery(username!, { skip: !username });

    if (isLoading) return <Loading />;

    return (
        <div className="w-full px-8 mt-10">
            {boards?.length === 0 && <p className="text-center text-gray-500">No boards yet.</p>}

            {boards && boards.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {boards.map((board) => (
                    <div key={board.id} className="min-w-0">
                        <div className="flex aspect-3/2 w-full gap-px overflow-hidden rounded-xl bg-white">
                        <div className="flex-2 bg-stone-200"></div>
                        <div className="flex flex-1 flex-col gap-px">
                            <div className="flex-1 bg-stone-200"></div>
                            <div className="flex-1 bg-stone-200"></div>
                        </div>
                        </div>
                        <div className="mt-2">
                        <h3 className="truncate font-semibold">{board.name}</h3>
                        {board.description && (
                            <p className="line-clamp-2 text-sm text-gray-500">{board.description}</p>
                        )}
                        </div>
                    </div>
                    ))}
                </div>
            )}
        </div>
    );
}