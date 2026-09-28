import { useState, type JSX } from "react";

type Ratings = {
  value: number;
  readonly?: boolean;
  placeholderRating: number;
  emptySymbol: JSX.Element;
  placeholderSymbol: JSX.Element;
  className?: string;
};

export const Ratings = ({
  value,
  readonly,
  placeholderRating,
  emptySymbol,
  placeholderSymbol,
  className,
}: Ratings) => {
  const [rating, setRating] = useState(value || 0);

  const handleStarClick = (newValue: number) => {
    if (!readonly) {
      setRating(newValue);
    }
  };

  const getStarSymbol = (currentValue: number) => {
    if (currentValue <= rating) {
      return placeholderSymbol;
    } else if (currentValue <= placeholderRating) {
      return emptySymbol;
    } else {
      return null;
    }
  };

  return (
    <>
      {[...Array(5)].map((_, index) => {
        const currentValue = index + 1;
        const starSymbol = getStarSymbol(currentValue);

        return (
          <span
            key={index}
            className={className}
            style={{
              display: "inline-block",
              marginInline: ".1rem",
            }}
            onClick={() => handleStarClick(currentValue)}
          >
            {starSymbol}
          </span>
        );
      })}
    </>
  );
};
