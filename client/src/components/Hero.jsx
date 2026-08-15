import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkle } from 'lucide-react';

const STATS = [
  { value: '200+', label: 'International Brands' },
  { value: '2,000+', label: 'High-Quality Products' },
  { value: '30,000+', label: 'Happy Customers' },
];

// Rotating hero slides — swap these image URLs/text for your own product
// photography whenever you have real images to use.
const SLIDES = [
  {
    image: 'https://stacktees.pk/wp-content/uploads/2026/03/Customized-Kids-Name-T-Shirt-Cap-Set-Model.png',
    alt: 'Featured clothing collection',
  },
  {
    image: 'https://starlet.pk/cdn/shop/files/p155.jpg?v=1773647324',
    alt: 'Featured footwear collection',
  },
  {
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxU1kAsKlN_GnQUdnS-cWvkvepC-DVYkZnFObYNtHoUQnSE7U7fzvaCcQ&s=10',
    alt: 'Featured accessories collection',
  },
];

const SLIDE_DURATION = 3500; // ms between auto-advances

const Hero = () => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((i) => (i + 1) % SLIDES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="bg-cloud">
      <div className="container grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <h1 className="font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            EVERYTHING YOU NEED, ALL IN ONE PLACE
          </h1>
          <p className="mt-5 max-w-md text-sm text-ink/60 sm:text-base">
            From everyday essentials to standout pieces, browse our full range of
            clothing, footwear, and accessories — crafted to match your style.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-ink px-10 py-4 text-sm font-semibold text-paper hover:bg-ink/90"
          >
            Shop Now
          </Link>

          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-ink/10 pt-8">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-extrabold sm:text-3xl">{s.value}</dd>
                <dd className="text-xs text-ink/60 sm:text-sm">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl2">
            {SLIDES.map((slide, i) => (
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.alt}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  i === active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
          </div>

          {/* Slide indicator dots */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === active ? 'w-6 bg-paper' : 'w-2 bg-paper/50'
                }`}
              />
            ))}
          </div>

          <Sparkle
            className="absolute -left-3 top-6 hidden text-ink sm:block"
            size={40}
            fill="currentColor"
          />
          <Sparkle
            className="absolute bottom-10 right-2 hidden text-ink sm:block"
            size={28}
            fill="currentColor"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;