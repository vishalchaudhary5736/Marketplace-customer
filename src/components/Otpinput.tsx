import { useRef } from "react";
import type { OTP_TYPE } from "../types/constantsType";

export function OtpInput({
  length = 6,
  value,
  onChange,
  disabled = false,
}: OTP_TYPE) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="relative w-full" onClick={() => inputRef.current?.focus()}>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        disabled={disabled}
        aria-label="Verification code"
        onChange={(e) => {
          const otp = e.target.value.replace(/\D/g, "").slice(0, length);
          onChange(otp);
        }}
        className="absolute inset-0 w-full h-full opacity-0 z-10 cursor-text peer"
      />
      <div className="flex justify-between gap-2">
        {Array.from({ length }, (_, index) => (
          <div
            key={index}
            className={`w-15 h-15.5  py-px px-0.5 flex items-center justify-center border border-lg text-xl rounded-[10px] font-semibold ${index === value.length ? "border-brand border-2" : "border-[rgb(214,211,206)]"} ${disabled ? "bg-gray-100" : "bg-white"}`}
          >
            {value[index] || ""}
          </div>
        ))}
      </div>
    </div>
  );
}
