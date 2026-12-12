type CheckBoxButtonProps = {
  value: boolean;
  onChange: (value: boolean) => void;
};

export function CheckBoxButton({ value, onChange }: CheckBoxButtonProps) {
  return (
    <>
      <div className="flex gap-3">
        <label
          className={`flex items-center gap-2 py-3 cursor-pointer transition-colors `}
        >
          <input
            type="checkbox"
            name="concent"
            checked={value}
            onChange={(e) => onChange(e.target.checked)}
            className="accent-brand w-4.5 h-4.5 cursor-pointer"
          />
          <span className="text-sm text-[#292524]">Set as default address</span>
        </label>
      </div>
    </>
  );
}
