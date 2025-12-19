import { Delete } from "lucide-react";
import { useState } from "react";

interface NumericKeyboardProps {
  value?: string;
  onChange?: (val: string) => void;
  allowDecimal?: boolean;
}

export default function NumericKeyboard({
  value = "",
  onChange,
  allowDecimal = true,
}: NumericKeyboardProps) {
  const [internalValue, setInternalValue] = useState(value);

  const currentValue = value !== undefined ? value : internalValue;

  const updateValue = (newVal: string) => {
    if (onChange) onChange(newVal);
    else setInternalValue(newVal);
  };

  const handlePress = (num: string) => {
    if (num === "." && !allowDecimal) return;
    if (num === "." && currentValue.includes(".")) return;
    updateValue(currentValue + num);
  };

  const handleBackspace = () => {
    updateValue(currentValue.slice(0, -1));
  };

  const rows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    [allowDecimal ? "." : "", "0", "⌫"],
  ];

  return (
    <div className="w-full flex flex-col gap-4 items-center">
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-around w-full gap-4">
          {row.map((item, i) =>
            item ? (
              <button
                key={i}
                onClick={() =>
                  item === "⌫" ? handleBackspace() : handlePress(item)
                }
                className="flex-1 rounded-full p-6 flex justify-center items-center 
                  bg-gray-100 dark:bg-neutral-800 
                  text-gray-800 dark:text-gray-100 
                  font-bold text-xl 
                  active:scale-95 transition-all duration-100"
              >
                {item === "⌫" ? (
                  <Delete size={28} />
                ) : (
                  item
                )}
              </button>
            ) : (
              <div key={i} className="flex-1" />
            )
          )}
        </div>
      ))}
    </div>
  );
}
