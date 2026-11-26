import { Link } from "react-router-dom";
import type { PinOut } from "../../features/pins/pinsApi";

export default function PinCard({ pin }: { pin:PinOut}) {
    return (
        <Link
            to={`/pin/${pin.id}`}
            aria-label={pin.title || "Open pin"}
            className="mb-4 block break-inside-avoid rounded-2xl"
        >
            <img
                src={pin.media_url}
                alt={pin.title ?? ""}
                loading="lazy"
                crossOrigin="anonymous"
                className="w-full rounded-2xl bg-gray-100 transition hover:brightness-90"
            />
       </Link>     
    )
}