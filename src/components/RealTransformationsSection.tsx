import React from 'react';

export const RealTransformationsSection: React.FC = () => {
  return (
    <section 
      id="real-transformations-section"
      className="relative bg-[#08080a] text-white py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-white/10 overflow-hidden"
    >
      {/* Testimonials Anchor */}
      <div id="testimonials-section" className="absolute -top-12 left-0 pointer-events-none" />
      <div className="max-w-7xl mx-auto">
        
        {/* Section Tag */}
        <div className="flex items-center gap-2 mb-6">
          <span className="h-1.5 w-1.5 bg-[#FFC515]"></span>
          <span className="text-[11px] font-mono-num font-bold uppercase tracking-[0.25em] text-[#FFC515]">
            AUTHENTIC RESULTS & TESTIMONIALS
          </span>
        </div>

        {/* Section Headline */}
        <div className="border-b border-white/10 pb-8 mb-10">
          <h2 className="text-4xl sm:text-6xl md:text-7xl font-extrabold uppercase tracking-tight leading-[0.94] font-display text-white">
            REAL CLIENTS.<br />
            <span className="text-[#FFC515]">REAL TRANSFORMATIONS.</span>
          </h2>
          <p className="text-white/60 font-mono-num text-sm sm:text-base mt-2 max-w-xl">
            Authentic journeys guided by Coach Neetu. Focused nutrition, progressive workouts, and consistent habits.
          </p>
        </div>

        {/* Client Video Testimonials */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
          {/* Jigisha */}
          <div className="border border-white/10 bg-[#101014] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            {/* Client Info Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-xl font-bold font-display uppercase text-white">
                  Jigisha
                </h3>
                <p className="text-xs text-white/50 font-mono-num mt-0.5">
                  WEIGHT LOSS // HOME WORKOUTS &amp; SAME HOME FOOD
                </p>
              </div>
              <span className="px-2.5 py-1 bg-[#FFC515]/10 border border-[#FFC515]/40 text-[#FFC515] font-mono-num font-bold text-xs uppercase">
                90 DAYS
              </span>
            </div>

            {/* Transformation Video */}
            <div className="relative border border-[#FFC515]/40 overflow-hidden bg-black aspect-video">
              <video
                src="/jigisha-transformation.mp4"
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              />
            </div>

            {/* Metric Delta & Testimonial */}
            <div className="space-y-3 pt-2">
              <div className="p-3 bg-[#14141a] border border-white/5 flex items-center justify-between font-mono-num text-xs">
                <span className="text-white/40 uppercase text-[10px]">PROGRESS METRIC</span>
                <span className="text-[#FFC515] font-bold text-sm">74 KGS → 63 KGS (-11 KGS)</span>
              </div>

              <p className="text-xs sm:text-sm text-white/70 italic font-mono-num leading-relaxed">
                &ldquo;From 74kgs to 63kgs in just 90 days. Same food, no fancy cooking, no restrictions—just home workouts and fun time with baby.&rdquo;
              </p>
            </div>
          </div>

          {/* Inderjeet Kaur */}
          <div className="border border-white/10 bg-[#101014] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            {/* Client Info Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-xl font-bold font-display uppercase text-white">
                  Inderjeet Kaur
                </h3>
                <p className="text-xs text-white/50 font-mono-num mt-0.5">
                  TRANSFORMATION // CONFIDENCE &amp; LIFESTYLE
                </p>
              </div>
              <span className="px-2.5 py-1 bg-[#FFC515]/10 border border-[#FFC515]/40 text-[#FFC515] font-mono-num font-bold text-xs uppercase">
                CLIENT STORY
              </span>
            </div>

            {/* Transformation Video */}
            <div className="relative border border-[#FFC515]/40 overflow-hidden bg-black aspect-video">
              <video
                src="/inderjeet-transformation.mp4"
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              />
            </div>

            {/* Testimonial */}
            <div className="space-y-3 pt-2">
              <p className="text-xs sm:text-sm text-white/70 italic font-mono-num leading-relaxed">
                &ldquo;She lost weight. But that&apos;s not the real transformation. The real transformation is how she&apos;s feeling.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Instagram CTA for More Testimonials & Daily Updates */}
        <div className="mt-10 p-6 bg-[#101014] border border-[#FFC515]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs font-mono-num font-bold uppercase tracking-widest text-[#FFC515]">
              MORE TESTIMONIALS &amp; DAILY UPDATES
            </p>
            <p className="text-sm text-white/70 font-mono-num mt-1">
              Follow Coach Neetu on Instagram for more client transformations, daily workouts, and nutrition tips.
            </p>
          </div>
          <a
            href="https://www.instagram.com/coachneetu.fit?hvrq=enJyaGhsYXByMmE0"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-6 py-3 bg-[#FFC515] hover:bg-[#e6b012] text-black font-mono-num font-extrabold text-xs uppercase tracking-wider transition-colors"
          >
            Follow @coachneetu.fit →
          </a>
        </div>

      </div>
    </section>
  );
};
