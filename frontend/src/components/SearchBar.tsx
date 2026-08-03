import { FaSearch } from "react-icons/fa";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({
  value,
  onChange,
}: SearchBarProps) {
  return (
    <div className="relative w-full max-w-xl">

      <FaSearch
        className="absolute left-5 top-1/2 -translate-y-1/2 text-[#6D4C41]"
      />

      <input
        type="text"
        placeholder="Buscar una bebida..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full
          bg-white
          rounded-full
          py-4
          pl-14
          pr-6
          shadow-lg
          outline-none
          border-2
          border-transparent
          focus:border-[#C8A165]
          transition
        "
      />

    </div>
  );
}