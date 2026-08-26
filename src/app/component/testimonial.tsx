import { Star, Quote } from "lucide-react";
import Image from "next/image";

const testimonials = [
  {
    name: "Rajesh Kumar",
    role: "Business Owner",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh",
    rating: 5,
    text: "Excellent service! They repaired my laptop within 2 days and it works perfectly now. The staff was very professional and the pricing was fair.",
  },
  {
    name: "Sita Sharma",
    role: "Teacher",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sita",
    rating: 5,
    text: "Bought a mixer grinder from Saurav Trades and I'm extremely satisfied. Quality products at reasonable prices. Highly recommend!",
  },
  {
    name: "Anil Thapa",
    role: "Engineer",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anil",
    rating: 5,
    text: "Best distributor in town! They supply a wide range of daily household items and their service is top-notch. Very satisfied with my experience.",
  },
  {
    name: "Priya Gurung",
    role: "Student",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    rating: 4,
    text: "Great experience shopping for my home essentials here. The team explained everything clearly and delivery was smooth.",
  },
  {
    name: "Mohan Rai",
    role: "Shopkeeper",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mohan",
    rating: 5,
    text: "I've been a regular customer for 3 years. Their after-sales service is excellent and they always stand behind their products.",
  },
  {
    name: "Sunita Tamang",
    role: "Homemaker",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sunita",
    rating: 5,
    text: "Very helpful staff! They guided me through choosing the right products for my home. Quality is excellent and prices are competitive.",
  },
];

export default function Testimonials() {
  return (
    <section id="testimonial" className="py-12 sm:py-16 relative overflow-hidden bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface-light)]">
      {/* Background Blobs */}
      <div className="ocean-blob ocean-blob-1" />
      <div className="ocean-blob ocean-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--ocean-text)]">
            Customer Reviews
          </h2>
          <p className="mt-4 text-lg text-[var(--ocean-text-secondary)]">
            See what our happy customers have to say
          </p>
        </div>

        {/* Testimonials Scroll Container */}
        <div className="overflow-x-auto hide-scrollbar pb-6 -mx-4 sm:mx-0 px-4 sm:px-0">
          <div className="flex gap-4 sm:gap-6" style={{ minWidth: "min-content" }}>
            {testimonials.map((testimonial, idx) => (
              <div
                key={idx}
                className="bg-[var(--ocean-panel-2)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 hover:shadow-2xl hover:shadow-green-900/20 transition-all duration-300 active:scale-95 touch-manipulation shrink-0"
                style={{ width: "280px" }}
              >
                {/* Quote Icon */}
                <div className="mb-4">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]">
                    <Quote size={16} className="text-[var(--ocean-accent)]" aria-hidden="true" />
                  </div>
                </div>

                {/* Rating */}
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      aria-hidden="true"
                      className={
                        i < testimonial.rating
                          ? "fill-[var(--ocean-accent)] text-[var(--ocean-accent)]"
                          : "text-[color-mix(in_srgb,var(--ocean-on-panel)_20%,transparent)]"
                      }
                    />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-[var(--ocean-on-panel)] text-sm leading-relaxed mb-4">
                  &ldquo;{testimonial.text}&rdquo;
                </p>

                {/* User Info */}
                <div className="flex items-center gap-3 pt-4 border-t border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)]">
                  <Image
                    src={testimonial.image}
                    alt={testimonial.name}
                    width={40}
                    height={40}
                    loading="lazy"
                    unoptimized
                    className="w-10 h-10 rounded-full bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] shrink-0"
                  />
                  <div>
                    <h4 className="font-semibold text-[var(--ocean-on-panel)] text-sm">
                      {testimonial.name}
                    </h4>
                    <p className="text-xs text-[var(--ocean-on-panel-muted)]">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}