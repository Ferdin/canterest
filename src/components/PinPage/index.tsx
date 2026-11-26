import { useNavigate, useParams } from "react-router-dom";
import { useGetPinDetailQuery, useGetPinsQuery } from "../../features/pins/pinsApi";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import Loading from "../MiscAnimatedComponents/Loading";
import PinBox from "../PinBox";
import PinDetailsTopSection from "../PinDetailsTopSection";
import PinDetails from "../PinDetails";
import PinCard from "../PinCard";

export default function PinPage() {
    const { pinId } = useParams();
    const id = Number(pinId);
    const isValidId = Number.isInteger(id) && id > 0;
    const navigate = useNavigate();

    const { data: pin, isLoading, isError } = useGetPinDetailQuery(id, { skip: !isValidId });
    const { data: pins = [] } = useGetPinsQuery();
    const otherPins = pins.filter((other) => other.id != id);

    // Opening another pin from the side grid starts at the top of the page.
    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [id]);

    const goBack = () => {
        // React Router keeps a history index; 0 means this page was opened directly.
        const canGoBack = (window.history.state?.idx ?? 0) > 0;
        if (canGoBack) navigate(-1);
        else navigate("/");
    }
    return (
        <div className="px-4 py-4">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                {/* Expanded pin, top left */}
                <section className="w-full shrink-0 lg:w-[55%]">
                    {isLoading && (
                        <div className="flex justify-center py-16">
                            <Loading />
                        </div>
                    )}

                    {(!isValidId || isError) && (
                        <p className="py-16 text-center text-gray-600">This pin couldn't be found.</p>
                    )}

                    {pin && (
                        <PinBox selected>
                            <article className="flex flex-row">
                                <button
                                    type="button"
                                    onClick={goBack}
                                    aria-label="Go back"
                                    className="mb-4 rounded-full p-2 hover:bg-olive-100"
                                >
                                    <ChevronLeft size={28} />
                                </button>
                                <img
                                    src={pin.media_url}
                                    alt={pin.alt_text || pin.title || ""}
                                    crossOrigin="anonymous"
                                    className="w-[50%] self-start rounded-2xl bg-gray-100"
                                />
                                <div className="flex w-full flex-col pl-2">
                                    <PinDetailsTopSection pinId={pin.id} />
                                    <PinDetails pinId={pin.id} />
                                </div>
                            </article>
                        </PinBox>
                    )}
                </section>

                {/* The rest of the pins, beside it */}
                <section aria-label="More pins" className="min-w-0 flex-1 columns-2 gap-4 xl:columns-3">
                    {otherPins.map((other) => (
                        <PinCard key={other.id} pin={other} />
                    ))}
                </section>
            </div>
        </div>
    );
}