import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
type InputVariants = "default" | "error" | "login";
interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  variant: InputVariants;
  label?: string;
  helperText?: string;
  errorText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      placeholder,
      type,
      label,
      startIcon,
      endIcon,
      errorText,
      value,
      helperText,
      id,
      disabled,
      onChange,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const isError = variant === "error" || Boolean(errorText);
    const activeVariant = isError ? "error" : variant;
    const [dynamicWidth, setDynamicWidth] = useState<number | undefined>(
      undefined,
    );
    const spanRef = useRef<HTMLSpanElement>(null);
    const variants: Record<InputVariants, string> = {
      default:
        "px-4 py-1 justify-center item-center border-gray-200 rounded-2 bg-transparent",
      error:
        "px-4 py-1 justify-center item-center border-gray-200 rounded-2 bg-transparent",
      login:
        "px-4 py-1 justify-center item-center border-gray-200 rounded-2 bg-transparent",
    };

    useEffect(() => {
      if (spanRef.current) {
        const textToMeasure = value as string;
        spanRef.current.textContent = textToMeasure;
        const width = spanRef.current.offsetWidth;
        setDynamicWidth(width + 32);
      }
    }, [value, placeholder]);
    const inputStyle = {
      width: dynamicWidth ? `${dynamicWidth}px`: '100%',
      minWidth: '50px'
    }

    return (
      <div>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-black bg-white font-semibold transition-colors"
          >
            {label}
          </label>
        )}
        {
          <div
            className={
              "relative flex items-center w-full transition-all duration-200 group border" +
              variants[activeVariant] +
              className
            }
          >
            {startIcon && (
              <div className="shrink-0 ml-2 text-gray-400 group-focus-within:text-white transition-colors">
                {startIcon}
              </div>
            )}
            <span className="absolute invisible whitespace-pre pointer-events-none">
              {(value as string) || placeholder || ""}
            </span>
            <input
              id={inputId}
              type={type}
              value={value}
              ref={ref}
              disabled={disabled}
              placeholder={placeholder}
              onChange={onChange}
              style={inputStyle}
              {...props}
            />
            {endIcon && (
              <div className="shrink-0 ml-2 text-gray-400 group-focus-within:text-white transition-colors">
                {endIcon}
              </div>
            )}
            {(errorText || helperText) && <p className={
                `text-4 leading-none mt-2 px-4 ${isError ? 'text-red-300' : 'text-white/60'}`
            }></p>}
          </div>
        }
      </div>
    );
  },
);

export default Input;
