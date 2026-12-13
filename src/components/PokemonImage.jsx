// Image with the grey «Немає зображення» box when PokeAPI has no picture.
export default function PokemonImage({ src, alt, className, loading = 'lazy' }) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-slate-100 text-center text-xs text-slate-400 transition-colors duration-500 dark:bg-white/5 dark:text-sky-300/70 ${className}`}
      >
        Немає зображення
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={`object-contain ${className}`}
    />
  )
}
