// import { useRef } from "react";
// import usePlacesAutocomplete from "../../utils/usePlacesAutocomplete";

// const AddressAutocomplete = ({
//   placeholder,
//   value,
//   onChange,
//   onPlaceSelect,
//   id,
// }) => {
//   const inputRef = useRef(null);

//   usePlacesAutocomplete(inputRef, onChange, onPlaceSelect);

//   return (
//     <div className="relative">
//       <input
//         ref={inputRef}
//         id={id}
//         type="text"
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         className="w-full border border-stone-200 rounded-lg px-3 py-2.5 pl-8"
//       />
//     </div>
//   );
// };

// export default AddressAutocomplete;
// AddressAutocomplete.jsx
import { useRef } from "react";
import usePlacesAutocomplete from "../../utils/usePlacesAutocomplete";

const LocationPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const AddressAutocomplete = ({ placeholder, value, onChange, onPlaceSelect, id }) => {
  const inputRef = useRef(null);
  usePlacesAutocomplete(inputRef, onChange, onPlaceSelect);

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-stone-200 rounded-lg px-3 py-[10px] pl-8 text-[13px] text-stone-700 placeholder-stone-300 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition"
      />
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
        <LocationPinIcon />
      </span>
    </div>
  );
};

export default AddressAutocomplete;