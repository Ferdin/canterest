import { ChevronDown} from "lucide-react";
import { useGetPinDetailQuery, type PinOut } from "../../features/pins/pinsApi";
import SaveToBoard from "./SaveToBoard";

export default function PinDetailsTopSection({ pinId }: { pinId: PinOut["id"] }) {
    const { data: pin, isLoading, isError } = useGetPinDetailQuery(pinId);

    if (isLoading) {
        return <p className="px-2 py-4 text-sm text-gray-500">Loading…</p>;
    }

    if (isError || !pin) {
        return <p className="px-2 py-4 text-sm text-red-600">Couldn't load this pin.</p>;
    }

    return (
        <div className="flex flex-row justify-between ">
            <div className="flex flex-row items-center gap-2">
                <SaveToBoard pinId={pinId} />
            </div>
        </div>
    )
}