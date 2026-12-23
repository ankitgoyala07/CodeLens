function resolveImageSrc(imageSrc, profileImage) {
  if (imageSrc) return imageSrc;
  if (!profileImage) return "";
  if (profileImage.startsWith("http") || profileImage.startsWith("blob:")) {
    return profileImage;
  }
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl && apiUrl.startsWith("http")) {
    return new URL(profileImage, apiUrl).href;
  }
  return profileImage;
}

export default function ProfileAvatar({ user, imageSrc = "", className = "" }) {
  const name = user?.full_name || "CodeLens User";
  const src = resolveImageSrc(imageSrc, user?.profile_image);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 text-slate-700 ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={`${name}'s profile`}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full"
          aria-label="Default profile avatar"
          role="img"
        >
          <rect width="120" height="120" fill="#eef2f7" />
          <path
            d="M24 120c4-22 18-32 36-32s32 10 36 32"
            fill="#1f2937"
          />
          <path d="M51 74h18v18c0 5-18 5-18 0z" fill="#f3c6a5" />
          <circle cx="60" cy="54" r="21" fill="#fbd7ba" />
          <path
            d="M39 50c0-14 10-24 23-24 12 0 21 9 20 22-4-7-12-10-22-9-9 1-16 5-21 11z"
            fill="#1f2937"
          />
          <circle cx="52" cy="54" r="2.2" fill="#1f2937" />
          <circle cx="68" cy="54" r="2.2" fill="#1f2937" />
          <path
            d="M55 64c3 3 7 3 10 0"
            fill="none"
            stroke="#c68b67"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
