import Hero from '../components/Hero';
import BrandStrip from '../components/BrandStrip';
import CategoryTiles from '../components/CategoryTiles';
import ProductRail from '../components/ProductRail';

const Home = () => (
  <>
    <Hero />
    <BrandStrip />
    <ProductRail
      title="New Arrivals"
      params={{ sort: '-createdAt', limit: 4 }}
      viewAllHref="/shop?sort=-createdAt"
    />
    <div className="container">
      <hr className="border-line" />
    </div>
    <ProductRail
      title="Top Selling"
      params={{ sort: '-ratingsAverage', limit: 4 }}
      viewAllHref="/shop?sort=-ratingsAverage"
    />
    <CategoryTiles />

    <section className="bg-ink">
      <div className="container flex flex-col items-center gap-5 py-14 text-center sm:flex-row sm:justify-between sm:text-left">
        <h2 className="max-w-md font-display text-2xl font-bold text-paper sm:text-3xl">
          Stay up to date with our latest drops
        </h2>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex w-full max-w-sm items-center gap-2 rounded-full bg-paper p-1.5 pl-5"
        >
          <input
            type="email"
            required
            placeholder="Enter your email"
            className="w-full bg-transparent text-sm outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  </>
);

export default Home;
