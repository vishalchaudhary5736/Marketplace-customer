import type {
  ADDRESS_TYPES,
  ADDRESS_VALUE_TYPES,
} from "../types/constantsType";

type RadioButtonProps = {
  addressType: ADDRESS_TYPES[];
  value: ADDRESS_VALUE_TYPES;
  onChange: (value: ADDRESS_VALUE_TYPES) => void;
};

export function RadioButton({
  addressType,
  value,
  onChange,
}: RadioButtonProps) {
  return (
    <div className="flex gap-3">
      {addressType.map((item) => (
        <label
          key={item.value}
          className={`flex items-center gap-2 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors ${
            value === item.value
              ? "border-brand font-semibold"
              : "border-[#E7E5E4] font-normal"
          }`}
        >
          <input
            type="radio"
            name="addressType"
            value={item.value}
            checked={value === item.value}
            onChange={() => onChange(item.value)}
            className="accent-brand w-3.5 h-3.5 cursor-pointer"
          />

          <span className="text-sm text-[#292524]">{item.label}</span>
        </label>
      ))}
    </div>
  );
}
