// Already-optimized source images are served using native lazy loading and
// explicit ImageKit srcSet candidates. Static export does not need an image server.
export default function Photo({ alt = "", loading = "lazy", decoding = "async", ...props }) {
  return <img alt={alt} loading={loading} decoding={decoding} {...props} />;
}
