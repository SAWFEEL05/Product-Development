// /**
//  * Reusable component for gradient-colored text
//  * Usage: <GradientText>Your text here</GradientText>
//  */
// export default function GradientText({ children, className = "", style = {} }) {
//   return (
//     <span
//       className={className}
//       style={{
//         background: "linear-gradient(135deg,#2563eb,#10b981)",
//         WebkitBackgroundClip: "text",
//         WebkitTextFillColor: "transparent",
//         display: "inline",
//         ...style,
//       }}
//     >
//       {children}
//     </span>
//   );
// }

/**
 * Reusable component for gradient-colored text
 * Spotify Design System Version 🎵
 * Usage: <GradientText>Your text here</GradientText>
 */
export default function GradientText({ children, className = "", style = {} }) {
  // 🎵 Spotify Gradient Variables
  const GRADIENT = "linear-gradient(135deg, #1DB954, #1ED760)"; // Spotify Green → Logo Green
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  return (
    <span
      className={className}
      style={{
        background: GRADIENT,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent", // Fallback for unsupported browsers
        display: "inline",
        fontFamily: SPOTIFY_FONT,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        ...style,
      }}
    >
      {children}
    </span>
  );
}