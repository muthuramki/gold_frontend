import { useEffect } from "react";

export default function useGoogleMaps(apiKey) {
//   useEffect(() => {
//     if (!apiKey) return;

//     // Already loaded
//     if (window.google?.maps?.places) return;

//     // Script already added
//     if (document.getElementById("google-maps-script")) return;

//     const script = document.createElement("script");
//     script.id = "google-maps-script";
//     script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async`;
//     script.async = true;
//     script.defer = true;

//     document.head.appendChild(script);
//   }, [apiKey]);
}