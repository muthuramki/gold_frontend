// import { useEffect } from "react";

// export default function usePlacesAutocomplete(
//   inputRef,
//   onChange,
//   onPlaceSelect
// ) {
//   useEffect(() => {
//     if (!inputRef.current) return;

//     const initAutocomplete = () => {
//       if (!window.google?.maps?.places) return;

//       const autocomplete = new window.google.maps.places.Autocomplete(
//         inputRef.current,
//         {
//           types: ["geocode"],
//           componentRestrictions: { country: "in" },
//         }
//       );

//       autocomplete.addListener("place_changed", () => {
//         const place = autocomplete.getPlace();

//         if (place.formatted_address) {
//           onChange({
//             target: {
//               value: place.formatted_address,
//             },
//           });

//           if (onPlaceSelect) {
//             onPlaceSelect(place);
//           }
//         }
//       });
//     };

//     if (window.google?.maps?.places) {
//       initAutocomplete();
//     } else {
//       const interval = setInterval(() => {
//         if (window.google?.maps?.places) {
//           clearInterval(interval);
//           initAutocomplete();
//         }
//       }, 300);

//       return () => clearInterval(interval);
//     }
//   }, [inputRef, onChange, onPlaceSelect]);
// }


import { useEffect, useRef } from "react";

export default function usePlacesAutocomplete(inputRef, onChange, onPlaceSelect) {
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!inputRef.current) return;

    const API_KEY = import.meta.env.VITE_LOCATIONIQ_KEY;
    let dropdown = document.createElement("div");
    dropdown.className = "locationiq-dropdown";
    dropdown.style.cssText = `
      position: absolute;
      z-index: 9999;
      background: white;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      width: 100%;
      max-height: 200px;
      overflow-y: auto;
      display: none;
    `;
    inputRef.current.parentElement.style.position = "relative";
    inputRef.current.parentElement.appendChild(dropdown);
    dropdownRef.current = dropdown;

    let debounceTimer;

    const handleInput = async (e) => {
      const query = e.target.value;
      if (query.length < 3) {
        dropdown.style.display = "none";
        return;
      }

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        try {
          const res = await fetch(
            `https://api.locationiq.com/v1/autocomplete?key=${API_KEY}&q=${encodeURIComponent(query)}&countrycodes=in&limit=5&format=json`
          );
          const data = await res.json();

          dropdown.innerHTML = "";
          if (!data || data.error) {
            dropdown.style.display = "none";
            return;
          }

          data.forEach((place) => {
            const item = document.createElement("div");
            item.style.cssText = `
              padding: 9px 12px;
              font-size: 12px;
              color: #44403c;
              cursor: pointer;
              border-bottom: 1px solid #f5f5f4;
            `;
            item.textContent = place.display_name;

            item.addEventListener("mouseenter", () => {
              item.style.background = "#fefce8";
            });
            item.addEventListener("mouseleave", () => {
              item.style.background = "white";
            });

            item.addEventListener("mousedown", (e) => {
              e.preventDefault();
              onChange({ target: { value: place.display_name } });
              dropdown.style.display = "none";

              if (onPlaceSelect) {
                onPlaceSelect({
                  formatted_address: place.display_name,
                  geometry: {
                    location: {
                      lat: () => parseFloat(place.lat),
                      lng: () => parseFloat(place.lon),
                    },
                  },
                  address_components: [
                    {
                      long_name: place.address?.suburb || place.address?.neighbourhood || "",
                      types: ["sublocality_level_1"],
                    },
                    {
                      long_name: place.address?.city || place.address?.town || "",
                      types: ["locality"],
                    },
                  ],
                });
              }
            });

            dropdown.appendChild(item);
          });

          dropdown.style.display = data.length ? "block" : "none";
        } catch (err) {
          console.error("LocationIQ error:", err);
        }
      }, 300);
    };

    const handleBlur = () => {
      setTimeout(() => {
        dropdown.style.display = "none";
      }, 150);
    };

    inputRef.current.addEventListener("input", handleInput);
    inputRef.current.addEventListener("blur", handleBlur);

    return () => {
      inputRef.current?.removeEventListener("input", handleInput);
      inputRef.current?.removeEventListener("blur", handleBlur);
      dropdown.remove();
      clearTimeout(debounceTimer);
    };
  }, []);
}