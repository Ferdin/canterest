import { useGetPinsQuery } from "../../features/pins/pinsApi"
import Loading from "../MiscAnimatedComponents/Loading";
import PinCard from "../PinCard";


export default function Pins() {
    const { data: pins = [], isLoading, isError, refetch } = useGetPinsQuery();

    if (isLoading) {
        return (
            <div className="flex justify-center py-16">
                <Loading/>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
                <p className="text-gray-600">Couldn't load pins</p>
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="rounded-full bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700"
                >
                    Try again
                </button>
            </div>
        )
    }

    if (pins.length === 0) {
        return <p className="py-16 text-center text-gray-600">No pins yet.</p>
    }

    return (
        <div className="columns-2 gap-4 px-4 py-4 sm:columns-3 lg:columns-4 xl:columns-5">
            {pins.map((pin) => (
                <PinCard key={pin.id} pin={pin} />
            ))}
        </div>
    );
}