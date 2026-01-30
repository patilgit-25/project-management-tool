const OrbitLogo = ({ className = "w-8 h-8" }) => (
    <svg
        viewBox="0 0 100 100"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        {/* Central Hub */}
        <circle cx="50" cy="50" r="16" className="fill-blue-600" />

        {/* Orbit Path 1 */}
        <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="6" className="text-blue-200 opacity-60" strokeDasharray="50 40" strokeLinecap="round" transform="rotate(-45 50 50)" />

        {/* Orbiting Dot 1 */}
        <circle cx="50" cy="18" r="8" className="fill-purple-500" />

        {/* Orbiting Dot 2 (Suggestion of motion) */}
        <circle cx="82" cy="50" r="6" className="fill-green-400" />
    </svg>
);

export default OrbitLogo;
