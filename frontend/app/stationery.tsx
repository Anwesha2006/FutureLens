import Image from "next/image";

// An original postmark and heart stamp shared by the letter and loader.
export function Stamp() {
  return (
    <svg className="postmark" aria-hidden="true" viewBox="0 0 168 100">
      <g transform="rotate(9 116 50)">
        <path
          fill="#c13526"
          stroke="#ffefcd"
          strokeWidth="5"
          strokeDasharray="4 3"
          d="M84 7h70v86H84z"
        />
        <path fill="none" stroke="#ffefcd" d="M91 14h56v72H91z" />
        <path fill="#ffeb82" d="M119 60 98 39C87 23 109 13 119 28 129 13 151 23 140 39Z" />
        <text
          x="119"
          y="79"
          fill="#fff5dc"
          fontSize="15"
          fontFamily="sans-serif"
          fontWeight="bold"
          textAnchor="middle"
        >
          2027
        </text>
      </g>
      <g stroke="currentColor" fill="none" strokeWidth="2" opacity=".78">
        <circle cx="71" cy="55" r="31" />
        <circle cx="71" cy="55" r="25" />
        {[42, 50, 58, 66].map((y) => (
          <path key={y} d={`M1 ${y}q12 -7 26 0t26 0`} />
        ))}
        <path d="m60 56 13-11 11 12-14 11z M60 56l13 1v-12" />
      </g>
    </svg>
  );
}
export function CardStack({ animate }: { animate: boolean }) {
  return (
    <div className={"card-stack" + (animate ? " assembling" : "")} aria-hidden="true">
      <div>
        <Image src="/vision/wild-exploration.webp" alt="" width={132} height={132} unoptimized />
      </div>
      <div>
        <Image src="/vision/bloom-balance.webp" alt="" width={132} height={132} unoptimized />
      </div>
      <div>
        <Stamp />
        <span>FutureLens</span>
        <i>2027</i>
      </div>
    </div>
  );
}
