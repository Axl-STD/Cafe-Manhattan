interface Props {
  selected: string;
  onSelect: (categoria: string) => void;
}

const categorias = [
  "Todos",
  "Calientes",
  "Fríos",
  "Smoothies",
  "Refrescantes",
];

export default function CategoryFilter({
  selected,
  onSelect,
}: Props) {
  return (
    <div className="flex flex-wrap gap-4 justify-center">

      {categorias.map((categoria) => (

        <button
          key={categoria}
          onClick={() => onSelect(categoria)}
          className={`
            px-6
            py-3
            rounded-full
            font-semibold
            transition
            ${
              selected === categoria
                ? "bg-[#4E342E] text-white"
                : "bg-white text-[#4E342E] hover:bg-[#C8A165]"
            }
          `}
        >
          {categoria}
        </button>

      ))}

    </div>
  );
}