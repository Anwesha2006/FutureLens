import Image from "next/image";

// An original postmark and orbital stamp shared by the letter and loader.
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
        <circle cx="119" cy="42" r="16" fill="#ffda70" />
        <ellipse
          cx="119"
          cy="42"
          rx="26"
          ry="6"
          transform="rotate(-32 119 42)"
          stroke="#fff5dc"
          strokeWidth="2"
          fill="none"
        />
        <text x="119" y="79" fill="#fff5dc" fontSize="15" fontFamily="Georgia" textAnchor="middle">
          2027
        </text>
      </g>
      <g stroke="currentColor" fill="none" strokeWidth="2" opacity=".78">
        <circle cx="71" cy="55" r="31" />
        <circle cx="71" cy="55" r="25" />
        {[42, 50, 58, 66].map((y) => (
          <path key={y} d={`M1 ${y}q12 -7 26 0t26 0`} />
        ))}
        <path d="m70 40 4 11 12 4-12 3-4 11-3-11-11-3 11-4Z" />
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
