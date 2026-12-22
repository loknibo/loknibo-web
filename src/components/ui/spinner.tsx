import { cn } from "@/lib/utils";

type ClassicProps = Omit<React.ComponentProps<"span">, "children">;
const segmentAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

function Spinner({ className, ...props }: ClassicProps) {
  return (
    <>
      <style>{`
        @keyframes loading-ui-classic-fade {
          0% {
            opacity: 1;
          }

          100% {
            opacity: 0.15;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          [data-loading-ui-classic] [data-loading-ui-classic-segment] {
            animation: none !important;
            opacity: 0.45;
          }
        }
      `}</style>
      <span
        role="status"
        data-loading-ui-classic
        className={cn("box-border inline-block size-5", className)}
        {...props}
      >
        <span aria-hidden="true" className="relative top-1/2 left-1/2 block size-full">
          {segmentAngles.map((angle, index) => (
            <span
              data-loading-ui-classic-segment
              key={angle}
              className="absolute top-[-3.9%] left-[-10%] block h-[8%] w-[24%] rounded-(--radius) bg-current"
              style={{
                transform: `rotate(${angle}deg) translate(146%)`,
                animation: "loading-ui-classic-fade var(--duration, 1.2s) linear infinite",
                animationDelay: `calc(var(--duration, 1.2s) / 12 * ${index - 12})`,
              }}
            />
          ))}
        </span>
        <span className="sr-only">Loading</span>
      </span>
    </>
  );
}

export { Spinner };
