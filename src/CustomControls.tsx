import React, { useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, MinusIcon, PlusIcon, UsersIcon } from "./icons";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (string | SelectOption)[];
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  className = "",
  ariaLabel
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Normalize options
  const normalizedOptions: SelectOption[] = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find((o) => o.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder || value || "Tanlang";

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={`custom-select ${open ? "open" : ""} ${className}`}
      aria-label={ariaLabel}
    >
      <button
        type="button"
        className="custom-select-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="custom-select-text">{displayText}</span>
        <ChevronDownIcon size={13} className="custom-select-arrow" />
      </button>

      {open && (
        <ul className="custom-select-menu" role="listbox">
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`custom-select-item ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <CheckIcon size={13} style={{ color: "#f4c27a" }} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface GuestStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  className?: string;
  ariaLabel?: string;
}

export function GuestStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  suffix = "mehmon",
  className = "",
  ariaLabel = "Mehmonlar soni"
}: GuestStepperProps) {
  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    if (value > min) onChange(value - 1);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    if (value < max) onChange(value + 1);
  };

  return (
    <div
      className={`guest-stepper ${className}`}
      aria-label={ariaLabel}
      role="group"
    >
      <button
        type="button"
        className="guest-stepper-btn"
        onClick={handleDecrement}
        disabled={value <= min}
        aria-label="Mehmonlar sonini kamaytirish"
      >
        <MinusIcon size={11} />
      </button>

      <div className="guest-stepper-val">
        <UsersIcon size={12} style={{ color: "#f4c27a", opacity: 0.9 }} />
        <span>
          {value} {suffix}
        </span>
      </div>

      <button
        type="button"
        className="guest-stepper-btn"
        onClick={handleIncrement}
        disabled={value >= max}
        aria-label="Mehmonlar sonini ko'paytirish"
      >
        <PlusIcon size={11} />
      </button>
    </div>
  );
}
