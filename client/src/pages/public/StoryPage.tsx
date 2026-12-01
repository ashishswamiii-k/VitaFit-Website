import { Award, FileText, Leaf } from 'lucide-react';

export function StoryPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">OUR STORY • EST. 2023</span>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
            Started in School. Built with Transparency.
          </h1>
          <p className="text-sm sm:text-base text-[var(--vf-muted)] leading-relaxed">
            VitaFit began in 2023 during the founders’ school years with a practical observation: Indian households trust traditional Kadha, yet measuring, grinding, simmering, and straining multiple herbs takes time that students, commuters, and working professionals rarely have.
          </p>
          <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
            Our early journey included hand-stitched cotton muslin prototypes, participation in <strong>Business Blasters 2023–24</strong>, early community selling trials, and shortlisting for the <strong>Seva First Innovation Challenge, iStart Rajasthan</strong>. We explicitly distinguish early selling experience from commercial product certification or licensing.
          </p>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <img
            src="/images/original/box-from-outside.jpg"
            alt="Original VitaFit prototype box"
            className="rounded-2xl h-64 w-full object-cover border border-[var(--vf-border)]"
          />
          <img
            src="/images/original/item-inside-box.jpg"
            alt="Original VitaFit cotton muslin pouches"
            className="rounded-2xl h-64 w-full object-cover border border-[var(--vf-border)]"
          />
        </div>
      </div>

      {/* Heritage & Milestones */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="vf-card p-6 space-y-3">
          <Leaf className="w-6 h-6 text-[#B99A56]" aria-hidden="true" />
          <h2 className="font-serif-editorial text-2xl font-semibold">Student-Founded Brand</h2>
          <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
            Established in 2023 as an independent Indian wellness brand focused on making traditional herbal Kadha preparation convenient, consistent, and portable.
          </p>
        </div>

        <div className="vf-card p-6 space-y-3">
          <Award className="w-6 h-6 text-[#B99A56]" aria-hidden="true" />
          <h2 className="font-serif-editorial text-2xl font-semibold">Early Recognition</h2>
          <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
            <strong>Business Blasters 2023–24:</strong> Recognized among the Top-116 teams under the Directorate of Education entrepreneurship initiative. This represents an early-stage team achievement, not product certification.
          </p>
        </div>

        <div className="vf-card p-6 space-y-3">
          <FileText className="w-6 h-6 text-[#B99A56]" aria-hidden="true" />
          <h2 className="font-serif-editorial text-2xl font-semibold">Validation Roadmap</h2>
          <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
            Shortlisted for the Seva First Innovation Challenge, iStart Rajasthan. Current focus areas include botanical monograph verification, safety and contaminant testing, and regulatory alignment before commercial launch.
          </p>
        </div>
      </div>
    </div>
  );
}
