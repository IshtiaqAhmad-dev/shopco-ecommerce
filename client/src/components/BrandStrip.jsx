// Reference design shows real luxury logos; using invented wordmarks here
// instead of reproducing third-party trademarks.
const BRANDS = ['NOVA', 'ATELIER & CO', 'URBANE', 'VELVET LANE', 'MONO STUDIO'];

const BrandStrip = () => (
  <div className="bg-ink py-8">
    <div className="container flex flex-wrap items-center justify-between gap-6">
      {BRANDS.map((brand) => (
        <span
          key={brand}
          className="font-display text-lg font-bold tracking-wide text-paper/90 sm:text-2xl"
        >
          {brand}
        </span>
      ))}
    </div>
  </div>
);

export default BrandStrip;
