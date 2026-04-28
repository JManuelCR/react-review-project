import React from "react";

type ButtonVariants = "default" | "primary" | "secondary" | "ghost" | "large";

interface ButtonProps extends React.ComponentProps<"button"> {
  value: string;
  classname: string;
  variant: ButtonVariants;
  loading?: boolean;
  LoadingMessage: string;
  children?: React.ReactNode;
  childrenPosition: "left" | "right";
}
function Button(props: ButtonProps) {
  const {
    value,
    classname,
    variant,
    loading,
    LoadingMessage,
    children,
    childrenPosition,
  } = props;
  const variants: Record<ButtonVariants, string> = {
    default:
      "px-4 py-2 hover:border border-blue-500 background-blue-500 hover:background-blue-200 active:background-blue-600 shadow-1 shadow-black",
    primary:
      "px-4 py-2 hover:border border-blue-500 background-blue-500 hover:background-blue-200 active:background-blue-600 shadow-1 shadow-black",
    secondary:
      "px-4 py-2 hover:border border-blue-500 background-blue-500 hover:background-blue-200 active:background-blue-600 shadow-1 shadow-black",
    ghost:
      "px-4 py-2 hover:border border-blue-500 background-blue-500 hover:background-blue-200 active:background-blue-600 shadow-1 shadow-black",
    large:
      "px-4 py-2 hover:border border-blue-500 background-blue-500 hover:background-blue-200 active:background-blue-600 shadow-1 shadow-black",
  };
  return (
    <button className={variants[variant] + classname}>
      {loading ? (
        <div className="flex justify-center align-center gap-4">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle
              cx={50}
              cy={50}
              r={40}
              strokeWidth={10}
              strokeDasharray="160 314"
              strokeLinecap="round"
            />
          </svg>
          <span>{LoadingMessage}</span>
        </div>
      ) : (
        <div className="flex justify-center align-center gap-4">
          <span
            className={
              children && childrenPosition === "right"
                ? "order-last"
                : "order-first"
            }
          >
            {children}
          </span>
          <span className="order-none">{value}</span>
        </div>
      )}
    </button>
  );
}

export default Button;
